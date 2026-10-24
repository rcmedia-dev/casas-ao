# HOME-06 — Localizações em destaque

## Requisito (v1.1)
v1.1 §6.4: grelha de localizações (províncias/bairros) com contagens reais que navega para resultados filtrados.

## Contrato
- Entrada: `Location[]` (schema `locations.schema.json`); apenas `featured === true` na homepage.
- Cada cartão: imagem/label + `active_listings_count`; clique → `/comprar?localizacao=<id>` (ou `/arrendar` conforme contexto).
- Normalização de acentos na pesquisa (`huila` → `Huíla`).
- Sem contagem real → omite o número (nunca 0 inventado).

## Critérios de aceitação (binários)
- [ ] CA-1: só localizações `featured` renderizam na homepage.
- [ ] CA-2: clique navega para URL filtrada correta.
- [ ] CA-3: pesquisa `huila/Huíla/HUILA` devolve `Huíla`.
- [ ] CA-4: sem contagem → número omitido.
- [ ] CA-5: imagens com `alt` + dimensões; lazy exceto primeira dobra.

## Testes
- Integration: `GET /locations?q=huila` devolve `Huíla`.
- Contract: AJV contra `locations.schema.json`.
- E2E: clique → resultados filtrados.

## Dependências / Gates
- Inventário real de localizações (§6.4). Endpoint `GET /locations`.

## Rastreabilidade
v1.1 §6.4 + §9 → HOME-06 → contract + E2E → PR
