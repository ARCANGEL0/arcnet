import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

for (const f of walk("out")) {
  if (!/\.(html|js|css|txt)$/.test(f)) continue;
  const s = readFileSync(f, "utf8");
  const o = s.replaceAll('"/_next/', '"./_next/').replaceAll("'/_next/", "'./_next/").replaceAll("(/_next/", "(./_next/").replaceAll("`/_next/", "`./_next/");
  if (o !== s) writeFileSync(f, o);
}
