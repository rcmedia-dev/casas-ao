# HOME-13 — Analítica

## Requisito (v1.1)
v1.1 §11: eventos de pesquisa, clique em listagem, contacto e favorito, com consentimento.

## Contrato
- Eventos: `search_submitted {transaction_type, location_id?, category?, price_max?}`,
  `listing_clicked {id, position, sponsored}`, `favorite_toggled {id, state}`,
  `contact_started {id}` — sem PII.
- Sem consentimento → nenhum tracking (fila descartada); com consentimento → envio.
- Nomes/versão de eventos documentados; teste E2E espião de rede/dataLayer.

## Critérios de aceitação (binários)
- [ ] CA-1: submeter pesquisa dispara `search_submitted` com payload correto.
- [ ] CA-2: clique em cartão dispara `listing_clicked` com `sponsored` real.
- [ ] CA-3: sem consentimento, zero pedidos de tracking.
- [ ] CA-4: nenhum evento contém email/telefone/nome.
- [ ] CA-5: favoritos disparam `favorite_toggled` com estado.

## Testes
- Unit: `tests/unit/analytics.spec.ts` — construção de payloads, fila de consentimento.
- E2E: `tests/e2e/analytics.spec.ts` — dataLayer/rede espiada.

## Dependências / Gates
- Texto de consentimento aprovado pelo jurídico (gate). Provedor de analítica decidido.

## Rastreabilidade
v1.1 §11 → HOME-13 → unit + E2E → PR
