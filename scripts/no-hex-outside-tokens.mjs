// Lint P5 (HOME-01 CA-2): falha se houver hex fora de tokens/tokens.css.
// Uso: node scripts/no-hex-outside-tokens.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", ".git", ".hg", ".next", "out", "dist"]);
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const hits = [];

function walk(dir) {
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f)) continue;
    const p = join(dir, f);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(css|scss|less|js|jsx|ts|tsx|vue|svelte|html)$/.test(f)) {
      if (p.replace(/\\/g, "/").endsWith("tokens/tokens.css")) continue;
      const src = readFileSync(p, "utf8");
      const m = src.match(HEX);
      if (m) hits.push(`${p}: ${[...new Set(m)].join(", ")}`);
    }
  }
}
walk(ROOT);
if (hits.length) {
  console.error("HEX fora de tokens/tokens.css (P5 — HOME-01 CA-2):\n" + hits.join("\n"));
  process.exit(1);
}
console.log("Tokens OK: nenhum hex fora de tokens/tokens.css.");
