# HOME-14 — Auditoria de acessibilidade

## Requisito (v1.1)
v1.1 §8: homepage WCAG 2.2 AA — estrutura, foco, alvos, slider, imagens, formulários, cor e contraste.

## Contrato
- Estrutura semântica (`header/main/footer`, uma `h1`) + skip-link "Saltar para o conteúdo".
- Foco visível 2px com contraste 3:1 em todos os interativos.
- Alvos ≥ 44×44px; slider por teclado + pausa; `alt` correto (informativo vs decorativo).
- Labels e `aria-describedby` nos erros; informação nunca só por cor; contraste §3.4 verificado.

## Critérios de aceitação (binários)
- [ ] CA-1: estrutura semântica + skip-link funcionais.
- [ ] CA-2: foco visível 2px, contraste 3:1.
- [ ] CA-3: alvos ≥ 44×44px.
- [ ] CA-4: slider por teclado + pausa (ver HOME-05).
- [ ] CA-5: `alt` correto (informativo vs `alt=""` decorativo).
- [ ] CA-6: labels e `aria-describedby` nos erros.
- [ ] CA-7: informação nunca só por cor.
- [ ] CA-8: contraste §3.4 verificado (`scripts/check-contrast.mjs`).

## Testes
- Automático: axe-core 0 violações `critical`/`serious` (`tests/a11y/homepage.spec.ts`).
- Manual (checklist versionada no PR): teclado só, NVDA/VoiceOver, zoom 200%, reduced-motion.

## Dependências / Gates
- HOME-01..HOME-10. Nenhum ADR bloqueante direto.

## Rastreabilidade
v1.1 §8 → HOME-14 → axe + manual → PR
