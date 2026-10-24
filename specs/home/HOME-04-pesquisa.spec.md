# HOME-04 — Widget de pesquisa

## Requisito (v1.1)
v1.1 §6.3: pesquisa por separadores Comprar/Arrendar + localização + categoria + preço, com URL partilhável.

## Contrato
- Separadores `sale`/`rent` alternam `transaction_type`; repõem opções de preço e removem valores inválidos.
- `Onde?` é combobox ARIA: setas navegam, Enter submete, Esc fecha.
- URL resultante partilhável: `/comprar?...` ou `/arrendar?...` (contrato §3.3 do doc: tabela URL → API).
- Sem filtros → resultados gerais. Funciona sem mapa (JS de mapa opcional).

## Critérios de aceitação (binários)
- [ ] CA-1: mudar separador repõe opções de preço e limpa valor inválido.
- [ ] CA-2: URL de submissão corresponde ao contrato (ver `tests/unit/search-url.spec.ts`).
- [ ] CA-3: combobox cumpre padrão ARIA (setas/Enter/Esc + `aria-expanded`/`aria-activedescendant`).
- [ ] CA-4: mobile empilha; botão de submissão ≥ 48px.
- [ ] CA-5: estado "sem sugestões" visível e anunciado (`aria-live`).

## Testes
- Unit: `tests/unit/search-url.spec.ts`, `tests/unit/combobox.spec.ts`.
- Integration: normalização de acentos em `/locations` (huila → Huíla).
- E2E: `tests/e2e/search.spec.ts` — fluxo comprar e arrendar; verificar URL; verificar resultados.
- A11y: axe sem violações críticas no widget.

## Dependências / Gates
- ADR-012 (intervalos de preço) — proposto. Endpoints `GET /listings`, `GET /locations`.

## Rastreabilidade
v1.1 §6.3 + §9 → HOME-04 → unit + E2E → PR
