# HOME-11 — Imagens e performance

## Requisito (v1.1)
v1.1 §7: orçamentos de performance (LCP/CLS/INP) aplicados à homepage; imagens otimizadas.

## Contrato
- Hero slide 1: `fetchpriority="high"`, sem lazy; restantes lazy.
- Cartões/grelhas: `loading="lazy"`, `decoding="async"`, `width/height` (sem CLS).
- Formatos modernos (AVIF/WebP) com fallback; `srcset/sizes` por breakpoint.
- Orçamento CI: LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms (mobile Moto G4 / 4G, Lighthouse CI).

## Critérios de aceitação (binários)
- [ ] CA-1: slide 1 com `fetchpriority="high"`; restantes com `loading="lazy"`.
- [ ] CA-2: todas as imagens com dimensões explícitas (CLS ≈ 0 por imagens).
- [ ] CA-3: Lighthouse CI verde nos 3 orçamentos em PR.
- [ ] CA-4: fallback `--azul-principal` se imagem do hero falhar.
- [ ] CA-5: erro de rede → mensagem recuperável sem perder filtros (HOME-15).

## Testes
- Lighthouse CI (`.github/workflows/ci.yml`).
- E2E: `tests/e2e/network.spec.ts` — rede lenta/erro.
- Visual: sem layout shift em snapshots.

## Dependências / Gates
- Metas de orçamento acordadas (gate). HOME-05, HOME-06, HOME-07.

## Rastreabilidade
v1.1 §7 → HOME-11 → Lighthouse CI + E2E → PR
