// One-off asset generator (outputs are committed): favicons and the OG image (the name on a 0s-and-1s texture).
// Usage: node scripts/gen-assets.mjs
import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#16171A"/><text x="32" y="45" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-weight="700" font-size="38" fill="#E8E6E1">s</text><rect x="44" y="40" width="9" height="4" rx="1" fill="#A9B1FF"/></svg>`;
writeFileSync("public/favicon.svg", ICON);
for (const [size, name] of [[32, "favicon-32.png"], [180, "apple-touch-icon.png"], [512, "icon-512.png"]]) {
  await sharp(Buffer.from(ICON), { density: 1200 }).resize(size, size).png().toFile(`public/${name}`);
}

const font = (p) => readFileSync(p).toString("base64");
const geist = font("node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2");
const mono = font("node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2");
const html = `<!doctype html><html><head><style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${geist}) format("woff2");font-weight:100 900}
@font-face{font-family:M;src:url(data:font/woff2;base64,${mono}) format("woff2");font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#16171A;color:#E8E6E1;font-family:G;position:relative;overflow:hidden}
canvas{position:absolute;inset:0}
.t{position:absolute;left:84px;bottom:72px;right:84px;display:flex;justify-content:space-between;align-items:flex-end}
.r{font-size:30px;line-height:1.35;color:#C9C6BF;max-width:760px;letter-spacing:-.01em}
.u{font-family:M;font-size:22px;color:#A9B1FF}
.w{position:absolute;left:84px;top:64px;font-family:M;font-size:24px;color:#A9A69F}.w b{color:#A9B1FF;font-weight:400}
</style></head><body><canvas id="c" width="1200" height="630"></canvas>
<p class="w"><b>$</b> whoami</p>
<div class="t"><p class="r">Software engineer at SolarWinds.<br/>I automate things with AI and teach programming from the basics up.</p><p class="u">somansh.pages.dev</p></div>
<script>
const c=document.getElementById('c'),g=c.getContext('2d');
const o=document.createElement('canvas');o.width=1200;o.height=630;const q=o.getContext('2d');
q.font='650 230px G';q.letterSpacing='-12px';q.fillText('Somansh',70,330);
const d=q.getImageData(0,0,1200,630).data;g.textAlign='center';g.textBaseline='middle';
let s=1;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
for(let y=0;y<630;y+=9)for(let x=0;x<1200;x+=8){const on=d[(y*1200+x)*4+3]>140;const b=rnd()<.5?'0':'1';
 if(on){g.font='600 10px M';g.fillStyle='rgba(232,230,225,.95)';g.fillText(b,x,y)}
 else if(rnd()<.06){g.font='500 9px M';g.fillStyle='rgba(232,230,225,.16)';g.fillText(b,x+rnd()*4,y)}}
</script></body></html>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => new Promise((r) => setTimeout(r, 50)));
// re-run drawing once fonts are definitely loaded
await page.reload();
await page.setContent(html);
await page.evaluate(async () => { await document.fonts.load('650 230px G'); await document.fonts.load('600 10px M'); });
await page.evaluate(() => { const s = [...document.scripts].pop(); eval(s.textContent); });
await page.screenshot({ path: "public/og.png" });
await browser.close();
console.log("assets generated");
