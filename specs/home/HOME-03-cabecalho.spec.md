# HOME-03 — Cabeçalho

## Requisito (v1.1)
v1.1 §6.1: cabeçalho com marca, navegação principal, CTA "Anunciar" e menu mobile (hambúrguer).

## Contrato
- Desktop: marca à esquerda, nav centrada/direita, CTA "Anunciar" ≥ 48px.
- Mobile: hambúrguer abre/fecha painel; Esc fecha; foco preso no painel aberto; retorno de foco ao botão.
- `aria-expanded` sincronizado; navegação por teclado completa.
- Sticky sem cobrir skip-link nem conteúdo com scroll-margin.

## Critérios de aceitação (binários)
- [ ] CA-1: desktop exibe nav completa + CTA; mobile exibe hambúrguer.
- [ ] CA-2: abrir/fechar via clique, Enter/Espaço e Esc; `aria-expanded` correto.
- [ ] CA-3: foco visível e ordem lógica; skip-link funcional.
- [ ] CA-4: CTA ≥ 48px de altura em mobile.
- [ ] CA-5: sem sobreposição de conteúdo ao fazer scroll (anchor offset).

## Testes
- E2E: `tests/e2e/header.spec.ts` — desktop/mobile, teclado, Esc.
- A11y: axe 0 critical/serious no cabeçalho.
- Visual: snapshots desktop + mobile aberto/fechado.

## Dependências / Gates
- ADR-006 (itens Vender/Agências/Guias) — proposto; nav provisória até aceite.

## Rastreabilidade
v1.1 §6.1 → HOME-03 → E2E + axe → PR
