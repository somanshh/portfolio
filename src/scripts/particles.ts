/**
 * Hero signature (SPEC §8): a field of 0s and 1s that settles into the name, then drifts and leans away from the pointer.
 * - One THREE.Points draw call (GPU-instanced point sprites); glyphs come from a 2-cell texture atlas.
 * - The HTML <h1> stays in the DOM (LCP, screen readers, selection); the field is decoration.
 * - Particle count is capped; rendering pauses off-screen and in hidden tabs.
 * - The name always uses the dense sampling (step 3, cap 4200, size 1.6×); background digits have their own count,
 *   size and alpha (§0m) and are kept off the name.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, OrthographicCamera, Points, Scene, ShaderMaterial, WebGLRenderer } from "three";

const VERT = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aTarget;
  attribute float aGlyph;
  attribute float aSeed;
  uniform float uTime, uProgress, uSize, uAmbient, uPointerOn;
  uniform vec2 uPointer;
  varying float vGlyph;
  varying float vAlpha;
  float ease(float t) { return t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.; }
  void main() {
    float delay = aSeed * .35;
    float p = ease(clamp((uProgress - delay) / (1. - delay), 0., 1.));
    vec3 pos = mix(aStart, aTarget, p);
    float amp = mix(14., aTarget.z > .5 ? 1.2 : 10., p);
    pos.x += sin(uTime * .55 + aSeed * 40.) * amp;
    pos.y += cos(uTime * .45 + aSeed * 23.) * amp;
    vec2 d = pos.xy - uPointer;
    float dist = length(d);
    pos.xy += uPointerOn * normalize(d + 1e-4) * 22. * smoothstep(110., 0., dist);
    vGlyph = aGlyph;
    vAlpha = aTarget.z > .5 ? mix(.25, 1., p) : .22 + .22 * aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos.xy, 0., 1.);
    gl_PointSize = aTarget.z > .5 ? uSize : uAmbient * (.8 + .5 * aSeed);
  }`;
const FRAG = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uColor;
  varying float vGlyph;
  varying float vAlpha;
  void main() {
    vec2 uv = vec2((gl_PointCoord.x + vGlyph) * .5, 1. - gl_PointCoord.y);
    float a = texture2D(uAtlas, uv).a * vAlpha;
    if (a < .02) discard;
    gl_FragColor = vec4(uColor, a);
  }`;

function atlas() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.font = `600 52px ${getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace"}`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("0", 32, 35); g.fillText("1", 96, 35);
  const t = new CanvasTexture(c);
  return t;
}

function bitsColor() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--bits").trim() || "30,30,34";
  const [r, g, b] = v.split(",").map((n) => Number(n) / 255);
  return new Color(r, g, b);
}

/** Sample the visible <h1> into points (hero-local pixel coordinates). */
function sampleName(hero: HTMLElement, name: HTMLElement, step: number, cap: number) {
  const hr = hero.getBoundingClientRect();
  const r = name.getBoundingClientRect();
  const cs = getComputedStyle(name);
  const c = document.createElement("canvas");
  c.width = Math.ceil(r.width + 20); c.height = Math.ceil(r.height + 20);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  (g as any).letterSpacing = cs.letterSpacing;
  g.textBaseline = "alphabetic";
  // Match the DOM baseline: measure where the text's ascent sits inside the line box.
  const m = g.measureText(name.textContent ?? "");
  const lineH = parseFloat(cs.lineHeight) || r.height;
  const baseline = (lineH - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  g.fillStyle = "#000";
  g.fillText(name.textContent ?? "", 0, baseline);
  const data = g.getImageData(0, 0, c.width, c.height).data;
  let pts: [number, number][] = [];
  for (let y = 0; y < c.height; y += step)
    for (let x = 0; x < c.width; x += step)
      if (data[(y * c.width + x) * 4 + 3] > 140) pts.push([r.left - hr.left + x, r.top - hr.top + y]);
  if (pts.length > cap) { const k = pts.length / cap; pts = pts.filter((_, i) => Math.floor(i % k) === 0).slice(0, cap); }
  return pts;
}

export function mount(hero: HTMLElement) {
  const canvas = hero.querySelector<HTMLCanvasElement>("[data-field]")!;
  const name = hero.querySelector<HTMLElement>("[data-name]")!;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, -1, -10, 10);
  const material = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uProgress: { value: 0 }, uSize: { value: 8 }, uAmbient: { value: 15 * dpr }, uAtlas: { value: atlas() }, uColor: { value: bitsColor() }, uPointer: { value: [-9999, -9999] }, uPointerOn: { value: 0 } },
  });
  let points: Points | null = null;
  let w = 0, h = 0;

  function build() {
    w = hero.clientWidth; h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.right = w; camera.bottom = -h; camera.updateProjectionMatrix();
    // §0m: the name always gets the dense sampling, whatever the tile's width.
    const step = 3;
    const target = sampleName(hero, name, step, 4200);
    // Background digits: their own count, and never on top of the name.
    const ambient = Math.round((w * h) / 1900);
    let nameRight = -Infinity, nameTop = Infinity;
    for (const [x, y] of target) { if (x > nameRight) nameRight = x; if (y < nameTop) nameTop = y; }
    const onName = (x: number, y: number) => x < nameRight + 18 && y > nameTop - 14;
    const n = target.length + ambient;
    const start = new Float32Array(n * 3), tgt = new Float32Array(n * 3), glyph = new Float32Array(n), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let sx = Math.random() * w, sy = Math.random() * h;
      if (i >= target.length && target.length) for (let tries = 0; onName(sx, sy) && tries < 200; tries++) { sx = Math.random() * w; sy = Math.random() * h; }
      start.set([sx, -sy, 0], i * 3);
      if (i < target.length) tgt.set([target[i][0], -target[i][1], 1], i * 3);
      else tgt.set([sx, -sy, 0], i * 3);
      glyph[i] = Math.random() < .5 ? 0 : 1;
      seed[i] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(tgt.slice(), 3));
    geo.setAttribute("aStart", new BufferAttribute(start, 3));
    geo.setAttribute("aTarget", new BufferAttribute(tgt, 3));
    geo.setAttribute("aGlyph", new BufferAttribute(glyph, 1));
    geo.setAttribute("aSeed", new BufferAttribute(seed, 1));
    if (points) { scene.remove(points); points.geometry.dispose(); }
    points = new Points(geo, material);
    points.frustumCulled = false;
    scene.add(points);
    material.uniforms.uSize.value = step * 1.6 * dpr;
  }

  build();
  hero.dataset.gl = "on";
  const t0 = performance.now();
  let raf = 0, visible = true;
  const SETTLE_MS = w < 768 ? 1500 : 2200; // phones settle faster (§0h)
  function frame(now: number) {
    const t = (now - t0) / 1000;
    material.uniforms.uTime.value = t;
    material.uniforms.uProgress.value = Math.min(1, (now - t0) / SETTLE_MS);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  run();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); }).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : run()));
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    material.uniforms.uPointer.value = [e.clientX - r.left, -(e.clientY - r.top)];
    material.uniforms.uPointerOn.value = e.pointerType === "mouse" ? 1 : 0;
  });
  hero.addEventListener("pointerleave", () => { material.uniforms.uPointerOn.value = 0; });
  window.addEventListener("themechange", () => { material.uniforms.uColor.value = bitsColor(); });
  let rt = 0;
  new ResizeObserver(() => { clearTimeout(rt); rt = window.setTimeout(() => { if (hero.clientWidth !== w || Math.abs(hero.clientHeight - h) > 40) build(); }, 200); }).observe(hero);
  canvas.addEventListener("webglcontextlost", () => { stop(); hero.removeAttribute("data-gl"); });
}
