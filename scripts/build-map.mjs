// Build src/data/map.json from the UAE Startup Map's own data, so the hero shows real startups.
//   node scripts/build-map.mjs [path to uae-startups repo, default D:/uae-startups]
// Rerun whenever the map grows, then rebuild the site. Only positions, emirate counts and the
// data date are shipped; no names or sources.
import { readFileSync, writeFileSync } from "node:fs";
const repo = process.argv[2] || "D:/uae-startups";
const J = (p) => readFileSync(`${repo}/src/data/${p}`, "utf8");
const startups = J("startups.json").split("\n").map((l) => l.trim().replace(/,$/, "")).filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
const borders = JSON.parse(J("emirate-borders.json"));
const asOf = JSON.parse(J("intelligence.json")).asOf || "";

const W = 1000, LNG0 = 54.1, LNG1 = 56.15, LAT0 = 24.3, LAT1 = 25.85, COS = Math.cos((24.4 * Math.PI) / 180);
const K = W / ((LNG1 - LNG0) * COS), H = Math.round((LAT1 - LAT0) * K);
const xy = (lng, lat) => [(lng - LNG0) * COS * K, (LAT1 - lat) * K];
const r1 = (n) => Math.round(n * 10) / 10;

const paths = borders.features.flatMap((f) => f.geometry.coordinates.map((poly) =>
  "M" + poly[0].filter((_, i) => i % 2 === 0).map((p) => xy(...p).map(r1).join(",")).join(" L") + "Z"));
const dots = startups.filter((s) => s.lat && s.lng).map((s, i) => {
  const [x, y] = xy(s.lng, s.lat);
  return [r1(x + Math.sin(i * 12.9898) * 5.5), r1(y + Math.cos(i * 78.233) * 5.5)];
});
const count = (e) => startups.filter((s) => s.emirate === e).length;
const out = { w: W, h: H, asOf, total: startups.length, dubai: count("Dubai"), abuDhabi: count("Abu Dhabi"), sharjah: count("Sharjah"), paths, dots };
writeFileSync(new URL("../src/data/map.json", import.meta.url), JSON.stringify(out));
console.log({ total: out.total, dubai: out.dubai, abuDhabi: out.abuDhabi, sharjah: out.sharjah, asOf, dots: dots.length, kb: Math.round(JSON.stringify(out).length / 1024) });
