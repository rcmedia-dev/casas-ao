# ADR-009 — Contraste laranja / azul-vivo
- Estado: `proposto` (bloqueante HOME-01)
- Contexto: `--laranja-destaque` e `--azul-vivo` podem falhar 4.5:1 sobre branco.
- Questão: onde podem ser usados (fundo vs texto)?
- Proposta: laranja só em fundos grandes/CTA com texto escuro ou branco testado; texto sobre branco usa `--azul-principal`; script `check-contrast.mjs` bloqueia pares inválidos.
- Decisão: _por registar._
