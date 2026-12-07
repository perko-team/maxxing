// Lists English strings used with t("...") or in the data tables that have no Hebrew yet.
// Run: node scripts/i18n-missing.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const he = readdirSync("lib").filter((f) => /^he.*\.ts$/.test(f)).map((f) => readFileSync(join("lib", f), "utf8")).join("\n");
const have = new Set([...he.matchAll(/^\s*"((?:[^"\\\n]|\\.)*)"\s*:/gm)].map((m) => JSON.parse(`"${m[1]}"`)));

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (f === "node_modules" || f === ".next") continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|ts)$/.test(f) && !/lib[\\/]he[^\\/]*\.ts$/.test(p) && !p.includes("i18n")) out.push(p);
  }
  return out;
}
const found = new Map();
const add = (s, f) => { if (s && !found.has(s)) found.set(s, f); };
for (const f of [...walk("app"), ...walk("components"), ...walk("lib")]) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/\bt\(\s*"((?:[^"\\\n]|\\.)*)"/g)) add(JSON.parse(`"${m[1]}"`), f);
}
// data tables: every string literal in these files that looks like text
const tables = ["lib/questions.ts", "lib/products.ts", "lib/guides.ts"];
const skip = new Set(["slider", "hold", "Essential", "Optional"]);
for (const f of tables) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/"((?:[^"\\\n]|\\.){2,})"/g)) {
    const s = JSON.parse(`"${m[1]}"`);
    if (s.startsWith(", ") || s.endsWith(": [") || /^[a-z]+$/.test(s) || /^\d{6,}$/.test(s) || /^[a-z]+\//.test(s) || s.includes("import") || s.includes("./") || /^[A-Z][a-zA-Z]+$/.test(s) && f.includes("products") && ["CeraVe","Neutrogena","Eucerin","Pantene"].includes(s)) continue;
    add(s, f);
  }
}
const missing = [...found].filter(([s]) => !have.has(s));
for (const [s, f] of missing) console.log(JSON.stringify(s), "  //", f);
console.error(`\n${found.size} strings, ${missing.length} missing`);
