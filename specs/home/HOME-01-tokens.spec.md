# HOME-01 — Ficheiro de design tokens

## Requisito (v1.1)
v1.1 §3.2: ficheiro único global de tokens; nenhum componente usa hexadecimal diretamente. §3.4: pares de contraste verificados.

## Contrato
- `tokens/tokens.css` é a única fonte de cor/espaço/raio/tipografia/movimento.
- Componentes referenciam apenas `var(--*)`; nenhum hex/rgb/hsl fora de `tokens.css`.
- Pares de texto de §3.4 mantêm contraste ≥ 4.5:1 (texto normal) e foco visível 2px com 3:1.

## Critérios de aceitação (binários)
- [ ] CA-1: `tokens/tokens.css` contém todos os tokens de §3.2 (marca + semânticos + forma + espaçamento + tipografia + movimento).
- [ ] CA-2: lint (stylelint) falha se houver `#[0-9a-f]{3,8}` fora de `tokens.css`.
- [ ] CA-3: `scripts/check-contrast.mjs` passa para todos os pares de §3.4.
- [ ] CA-4: `prefers-reduced-motion` zera durações de transição/autoplay.

## Testes
- Unit/Lint: stylelint `no-hex-outside-tokens` (`npm run lint:tokens`).
- CI: `node scripts/check-contrast.mjs` contra §3.4.
- Visual: nenhuma regressão de cor após refatoração para tokens.

## Dependências / Gates
- ADR-008 (cor de links), ADR-009 (laranja/azul-vivo), ADR-010 (fonte) — propostos; tokens atuais são provisórios até aceite.

## Rastreabilidade
v1.1 §3.2 + §3.4 → HOME-01 → lint + check-contrast → PR
