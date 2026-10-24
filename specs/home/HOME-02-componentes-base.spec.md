# HOME-02 — Componentes base

## Requisito (v1.1)
Sistema de componentes partilhado (botão, input, etiqueta, cartão-base) com estados consistentes e acessíveis.

## Contrato
- `Button`: variantes `primary | secondary | ghost`; estados `default/hover/focus/disabled/loading`; alvo ≥ 44×44px; foco com anel de 2px (`--foco-anel`).
- `TextInput`/`Select`: label associado, `aria-describedby` para erro, erro com texto + ícone (nunca só cor).
- Todos usam apenas `var(--*)` de `tokens.css` (P5).

## Critérios de aceitação (binários)
- [ ] CA-1: botão primário/secundário/ghost renderizam com tokens; sem hex inline.
- [ ] CA-2: foco visível de 2px com contraste 3:1 (verificado por script/visual).
- [ ] CA-3: input com erro expõe `aria-invalid="true"` + `aria-describedby` → mensagem.
- [ ] CA-4: alvos de toque ≥ 44×44px (mobile e desktop).
- [ ] CA-5: `disabled` remove de tab order acionável; `loading` anuncia `aria-busy`.

## Testes
- Unit: render/estados de Button, TextInput, Select.
- A11y: axe 0 critical/serious no storybook/página de amostra.
- Visual: snapshots das 3 variantes × 5 estados.

## Dependências / Gates
- HOME-01 (tokens). ADR-008/009/010.

## Rastreabilidade
v1.1 §3 → HOME-02 → unit + a11y + visual → PR
