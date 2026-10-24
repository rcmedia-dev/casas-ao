# HOME-15 — Testes E2E (aceitação final)

## Requisito (v1.1)
v1.1 §15: checklist de aceitação da homepage executada em CI (desktop + mobile).

## Cenários (todos binários — passa/falha)
- [ ] Pesquisa Comprar → URL `/comprar?...` → resultados filtrados.
- [ ] Pesquisa Arrendar → URL `/arrendar?...` → resultados filtrados.
- [ ] Navegação por localização → resultados da localização.
- [ ] Slider: teclado, pausa, reduced-motion (ver HOME-05).
- [ ] Mobile (360px): hambúrguer, carrossel, pesquisa empilhada.
- [ ] Rede lenta/erro: mensagem recuperável sem perder filtros.
- [ ] Selo: com flag → visível + explicação; sem flag → ausente (ver HOME-08).
- [ ] Expirados/pausados nunca aparecem (SLA LIST-04).
- [ ] Favorito persiste estado com `aria-pressed` (se ADR-011 aceite).

## Testes
- Playwright: `tests/e2e/*.spec.ts` — desktop (1280) + mobile (360), Chromium + 1 WebKit.
- Dados: fixtures `tests/e2e/fixtures/listings.json` validadas contra `contracts/*.schema.json`.
- CI: `.github/workflows/ci.yml` — job `e2e` bloqueante.

## Dependências / Gates
- Todos os gates ADR resolvidos ou cenários condicionados com skip explícito + registo.

## Rastreabilidade
v1.1 §15 → HOME-15 → E2E completo → release
