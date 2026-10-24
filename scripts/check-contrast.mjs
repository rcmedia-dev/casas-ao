// Contraste WCAG 2.2 — pares de §3.4 (HOME-01 CA-3 / HOME-14 CA-8).
// Uso: node scripts/check-contrast.mjs  (falha != 0 se algum par < limite)
function luminance(hex) {
  const c = hex.replace("#", "");
  const v = [0, 2, 4].map((i) => {
    let x = parseInt(c.length === 3 ? c[i] + c[i] : c.slice(i, i + 2), 16) / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const pairs = [
  ["texto/base sobre branco", "#17222e", "#ffffff", 4.5],
  ["texto/secundário sobre branco", "#4a5a6d", "#ffffff", 4.5],
  ["azul-principal sobre branco", "#0b3d73", "#ffffff", 4.5],
  ["branco sobre azul-principal", "#ffffff", "#0b3d73", 4.5],
  ["erro sobre fundo-erro", "#b42318", "#fdeceb", 4.5],
  ["selo-verificado", "#0f5132", "#e6f2ec", 4.5],
];
let failed = 0;
for (const [name, fg, bg, min] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  console.log(`${ok ? "PASS" : "FAIL"} ${r.toFixed(2)}:1 — ${name} (${fg} sobre ${bg}, mín ${min}:1)`);
  if (!ok) failed++;
}
if (failed > 0) {
  console.error(`\n${failed} par(es) abaixo do mínimo. Ver ADR-009.`);
  process.exit(1);
} else console.log("\nContraste OK (HOME-01 CA-3).");
