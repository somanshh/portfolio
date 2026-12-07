// Post-build: replace 'unsafe-inline' for scripts in dist/_headers with sha256 hashes of every inline script.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const hashes = new Set();
for (const file of walk("dist").filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type="application\/ld\+json"/.test(m[1])) continue;
    hashes.add(`'sha256-${createHash("sha256").update(m[2]).digest("base64")}'`);
  }
}
const headers = readFileSync("dist/_headers", "utf8").replace(
  "script-src 'self' 'unsafe-inline'",
  `script-src 'self' ${[...hashes].join(" ")}`,
);
if (headers.includes("script-src 'self' 'unsafe-inline'")) throw new Error("CSP patch failed");
writeFileSync("dist/_headers", headers);
console.log(`csp: ${hashes.size} inline script hash(es)`);
