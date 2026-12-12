// The name tile (§0g.3): "Somansh" built from 0s and 1s. The solid letterforms have a dense grid of mono 0/1 glyphs
// cut into them (so the name reads at a glance and is made of bits up close), with sparse, faint bits around them.
// Motion is subtle: a few bits flip now and then, and a gentle shimmer sweeps across on hover. Reduced motion → one
// static frame. The <h1> keeps the real text (screen readers, selection); it only turns transparent once the bits are
// drawn. Pauses off-screen and when the tab is hidden. Plain 2D canvas, no dependencies.

type Cell = { x: number; y: number; on: boolean; bit: string };

export function mount(tile: HTMLElement) {
  const canvas = tile.querySelector<HTMLCanvasElement>("[data-field]");
  const name = tile.querySelector<HTMLElement>("[data-name]");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !name || !ctx) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  let cells: Cell[] = [];
  let letters: Cell[] = [];
  let size = 8; // glyph font size
  let cw = 5, ch = 8; // cell width/height: glyphs sit edge to edge like a dense printout
  let w = 0, h = 0, dpr = 1;
  let colors = { text: "#111", accent: "#4f46e5", surface: "#fff" };
  let visible = true;
  let flipTimer = 0;
  let shimmer: { t0: number } | null = null;
  let raf = 0;

  const readColors = () => {
    const cs = getComputedStyle(tile);
    colors = { text: cs.getPropertyValue("--text").trim() || "#111", accent: cs.getPropertyValue("--accent").trim() || "#4f46e5", surface: cs.backgroundColor || "#fff" };
  };

  function layout() {
    const t = tile.getBoundingClientRect();
    const r = { left: t.left + tile.clientLeft, top: t.top + tile.clientTop };
    const n = name!.getBoundingClientRect();
    w = tile.clientWidth; h = tile.clientHeight;
    if (!w || !h) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = w * dpr; canvas!.height = h * dpr;
    const cs = getComputedStyle(name!);
    const fontSize = parseFloat(cs.fontSize);
    // Mask: the name drawn in the h1's own font, at the h1's position.
    const m = document.createElement("canvas");
    m.width = w; m.height = h;
    const mc = m.getContext("2d", { willReadFrequently: true })!;
    mc.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
    if ("letterSpacing" in mc) (mc as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    const met = mc.measureText("Somansh");
    const left = n.left - r.left + parseFloat(cs.paddingLeft || "0");
    // CSS half-leading: the baseline sits at top + (line-height − (ascent + descent)) / 2 + ascent.
    const asc = met.fontBoundingBoxAscent ?? met.actualBoundingBoxAscent, desc = met.fontBoundingBoxDescent ?? met.actualBoundingBoxDescent;
    const lh = parseFloat(cs.lineHeight) || fontSize;
    const base = n.top - r.top + parseFloat(cs.paddingTop || "0") + (lh - (asc + desc)) / 2 + asc;
    const nameBottom = n.bottom - r.top;
    mc.fillStyle = "#000";
    mc.fillText(name!.textContent?.trim() || "Somansh", left, base);
    const data = mc.getImageData(0, 0, w, h).data;
    const alpha = (x: number, y: number) => data[(Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))) * 4 + 3]! / 255;
    // Glyphs at about a tenth of the name's size (never under 7 px), packed edge to edge.
    size = Math.max(7, Math.round(fontSize / 10));
    cw = size * 0.62; ch = size * 0.92;
    const nameTop = n.top - r.top;
    cells = [];
    for (let y = ch / 2; y < h; y += ch) for (let x = cw / 2; x < w; x += cw) {
      const on = alpha(x, y) > 0.4;
      // Sparse, faint bits only in the name's band (a stream the name emerges from), never behind the caption.
      if (!on && (y < nameTop || y > nameBottom || pseudo(x, y) > 0.1)) continue;
      cells.push({ x, y, on, bit: pseudo(y, x) > 0.5 ? "1" : "0" });
    }
    letters = cells.filter((c) => c.on);
    underlay = m;
    return true;
  }
  let underlay: HTMLCanvasElement | null = null;

  function drawCell(c: Cell, glow = 0) {
    ctx!.clearRect(c.x - cw / 2, c.y - ch / 2, cw, ch);
    ctx!.globalAlpha = 1;
    if (underlay) {
      // Re-paint this cell's slice of the solid letterforms (edge cells included) so redraws leave no holes.
      ctx!.save();
      ctx!.globalAlpha = 1;
      ctx!.drawImage(underlay, c.x - cw / 2, c.y - ch / 2, cw, ch, c.x - cw / 2, c.y - ch / 2, cw, ch);
      ctx!.restore();
    }
    // Inside the letters the bits are cut out of the solid fill (so the name reads at any size); outside, faint bits.
    ctx!.globalAlpha = c.on ? 0.42 + glow * 0.58 : 0.14;
    ctx!.fillStyle = c.on ? (glow > 0 ? mix(colors.surface, colors.accent, glow) : colors.surface) : colors.text;
    ctx!.fillText(c.bit, c.x, c.y + size * 0.04);
  }

  function draw() {
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);
    // Tint the underlay with the text colour.
    if (underlay) {
      const t = document.createElement("canvas");
      t.width = w; t.height = h;
      const tc = t.getContext("2d")!;
      tc.drawImage(underlay, 0, 0);
      tc.globalCompositeOperation = "source-in";
      tc.fillStyle = colors.text;
      tc.fillRect(0, 0, w, h);
      underlay = t;
    }
    ctx!.font = `600 ${size}px "Geist Mono Variable", ui-monospace, monospace`;
    ctx!.textAlign = "center";
    ctx!.textBaseline = "middle";
    for (const c of cells) drawCell(c);
  }

  function render() {
    readColors();
    if (!layout()) return;
    draw();
    tile.dataset.bits = "on";
  }

  // ---- Motion ----
  const motion = () => !calm.matches && visible && !document.hidden;
  function flip() {
    if (!motion() || !letters.length) return;
    for (let k = 0; k < Math.max(2, Math.round(letters.length / 450)); k++) {
      const c = letters[Math.floor(Math.random() * letters.length)]!;
      c.bit = c.bit === "1" ? "0" : "1";
      drawCell(c);
    }
  }
  function sweep(now: number) {
    if (!shimmer) return;
    const p = (now - shimmer.t0) / 1100;
    const band = -0.2 + p * 1.4;
    for (const c of letters) {
      const d = Math.abs(c.x / w - band);
      drawCell(c, d < 0.12 ? 1 - d / 0.12 : 0);
    }
    if (p < 1) raf = requestAnimationFrame(sweep);
    else { shimmer = null; for (const c of letters) drawCell(c); }
  }
  tile.addEventListener("pointerenter", () => {
    if (!motion() || shimmer) return;
    shimmer = { t0: performance.now() };
    raf = requestAnimationFrame(sweep);
  });
  const startFlips = () => { window.clearInterval(flipTimer); if (!calm.matches) flipTimer = window.setInterval(flip, 260); };

  // ---- Lifecycle ----
  let resizeRaf = 0;
  new ResizeObserver(() => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(render); }).observe(tile);
  new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }).observe(tile);
  calm.addEventListener("change", () => { cancelAnimationFrame(raf); shimmer = null; render(); startFlips(); });
  (document.fonts?.ready ?? Promise.resolve()).then(() => { render(); startFlips(); });
}

/** Deterministic noise in [0, 1) so the pattern is stable across redraws. */
function pseudo(x: number, y: number) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function mix(a: string, b: string, t: number) {
  const pa = rgb(a), pb = rgb(b);
  if (!pa || !pb) return t > 0.5 ? b : a;
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i]! - v) * t)).join(",")})`;
}
function rgb(c: string): number[] | null {
  const m = c.match(/^#([0-9a-f]{6})$/i);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1]!.slice(i, i + 2), 16));
  const r = c.match(/rgba?\(([^)]+)\)/);
  return r ? r[1]!.split(",").slice(0, 3).map((v) => parseFloat(v)) : null;
}
