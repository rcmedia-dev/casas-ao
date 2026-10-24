# Matriz de rastreabilidade — v1.1 → spec → teste → gate

| Requisito v1.1 | Spec | Teste | Gate |
|----------------|------|-------|------|
| §3.2 tokens | HOME-01 | `lint:tokens` + contraste | ADR-008/009/010 |
| §3.4 contraste | HOME-01/14 | `check:contrast` | ADR-009 |
| §6.1 cabeçalho | HOME-03 | `tests/e2e/header.spec.ts` + axe | ADR-006 |
| §6.2 hero | HOME-05 | `tests/e2e/hero.spec.ts` + visual | ADR-002, ADR-004 |
| §6.3 pesquisa | HOME-04 | `tests/unit/specs.spec.js` + `tests/e2e/search.spec.ts` | ADR-012 |
| §6.4 localizações | HOME-06 | contract + E2E | inventário real |
| §6.5 cartão | HOME-07 | contract + unit + E2E | ADR-007, ADR-011 |
| §6.5 selo | HOME-08 | unit + E2E | **ADR-001 (bloqueante)** |
| §6.6 porquê | HOME-09 | revisão copy + E2E flags | ADR-001/002/003/005 |
| §6.7 rodapé | HOME-10 | `tests/e2e/footer.spec.ts` | textos jurídicos |
| §7 performance | HOME-11 | Lighthouse CI + `network.spec.ts` | metas acordadas |
| §8 a11y | HOME-14 | `tests/a11y/homepage.spec.ts` + manual | — |
| §9 API | contratos | `tests/integration/contracts/*` | — |
| §10 SEO | HOME-12 | `tests/e2e/seo.spec.ts` | — |
| §11 analítica | HOME-13 | unit + `tests/e2e/analytics.spec.ts` | consentimento jurídico |
| §15 aceitação | HOME-15 | E2E completo | todos os gates |
