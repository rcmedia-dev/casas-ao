# HOME-07 — Cartão de imóvel (partilhado)

## Requisito (v1.1)
v1.1 §6.5: componente único para homepage e resultados; dados reais; desconhecido oculto; preço nunca texto; selo condicionado; patrocinado identificado.

## Contrato
- Entrada: `ListingCard` (`contracts/listings.schema.json`).
- Preço formatado `Intl.NumberFormat('pt-AO')`: "120 000 000 Kz" (total) / "350 000 Kz/mês" (rent).
- Métricas desconhecidas (`null`/ausentes) omitidas — nunca `0`.
- `verification.badge === true` (+ `level`) → selo (detalhe em HOME-08); senão ausente.
- `sponsored === true` → etiqueta "Patrocinado".
- Favorito: `aria-pressed` + rótulo; imagem com `alt` + dimensões, `loading="lazy"`.

## Critérios de aceitação (binários)
- [ ] CA-1: formatação de preço conforme locale pt-AO (total vs /mês).
- [ ] CA-2: `bedrooms: null` → métrica ausente (não "0").
- [ ] CA-3: `badge: false` → sem selo.
- [ ] CA-4: `sponsored: true` → etiqueta "Patrocinado" visível.
- [ ] CA-5: favorito com `aria-pressed` e rótulo acessível.
- [ ] CA-6: imagem com `alt` e dimensões; lazy.

## Testes
- Unit: `tests/unit/format-price.spec.ts`, render condicional (`tests/unit/listing-card.spec.ts`).
- Contract: AJV §3.1 (`tests/integration/contracts/listings.spec.ts`).
- E2E: cartão na homepage e em resultados.
- Visual: snapshot dos 3 estados (normal, patrocinado, sem métricas).
- A11y: axe no cartão.

## Dependências / Gates
- ADR-007 (critério de destaques + patrocinado), ADR-011 (favoritos no MVP).

## Rastreabilidade
v1.1 §6.5 + §9 → HOME-07 → unit + contract + E2E → PR
