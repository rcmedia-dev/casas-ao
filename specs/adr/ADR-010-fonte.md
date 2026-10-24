# ADR-010 — Fonte tipográfica
- Estado: `aceite` (2026-10-20)
- Contexto: v1.1 §3.2 — fonte da marca por definir (licença, pesos, alfabetos PT-AO).
- Decisão: **Poppins** (Google Fonts, OFL) com pesos 400/500/600/700/800 e `display=swap`; fallback de sistema em `--fonte-base`.
- Consequências: `tokens.css` atualizado; `index.html` e `headers.html` pré-carregam com `preconnect`; HOME-01 desloqueado neste ponto.
