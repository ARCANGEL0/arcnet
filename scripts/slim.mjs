import fs from "node:fs";
import path from "node:path";

const dir = "art/nx/static";
const css = fs.readdirSync(path.join(dir, "chunks")).filter((f) => f.endsWith(".css"));
const need = [0x41, 0x61, 0xb0, 0xa9, 0x2019, 0x2014, 0x3b1];
const hit = (r) => r.split(",").some((p) => {
  const m = p.trim().replace(/^U\+/i, "").split("-");
  const a = parseInt(m[0], 16), b = parseInt(m[1] ?? m[0], 16);
  return need.some((c) => c >= a && c <= b);
});
for (const f of css) {
  const fp = path.join(dir, "chunks", f);
  const src = fs.readFileSync(fp, "utf8");
  const out = src.replace(/@font-face\{[^}]*\}/g, (blk) => {
    const r = blk.match(/unicode-range:([^;}]*)/);
    return !r || hit(r[1]) ? blk : "";
  });
  fs.writeFileSync(fp, out);
}
const used = new Set();
for (const f of css) for (const m of fs.readFileSync(path.join(dir, "chunks", f), "utf8").matchAll(/media\/([^)"']+\.woff2)/g)) used.add(m[1]);
for (const m of fs.readFileSync("art/index.html", "utf8").matchAll(/media\/([^)"'\\]+\.woff2)/g)) used.add(m[1]);
const md = path.join(dir, "media");
let rm = 0;
for (const f of fs.readdirSync(md)) if (f.endsWith(".woff2") && !used.has(f)) { fs.unlinkSync(path.join(md, f)); rm++; }
console.log("fonts kept", used.size, "removed", rm);
const html = fs.readFileSync("art/index.html", "utf8");
const left = new Set(fs.readdirSync(md));
const fixed = html.replace(/<link[^>]*href="\.\/nx\/static\/media\/([^"]+\.woff2)"[^>]*\/?>/g, (tag, f) => (left.has(f) ? tag : ""));
fs.writeFileSync("art/index.html", fixed);
