# HOME-10 — Rodapé

## Requisito (v1.1)
v1.1 §6.7: rodapé com navegação secundária, contactos, textos jurídicos e seletor de idioma (se aplicável).

## Contrato
- Colunas: Comprar/Arrendar por categoria e localização; Institucional; Ajuda; Contactos.
- Linha jurídica: © ano, Termos, Privacidade, Livro de reclamações (texto final por jurídico).
- Links reais (nada de `#`); externos com indicação; `aria-label` em navs repetidas.

## Critérios de aceitação (binários)
- [ ] CA-1: todas as colunas com links reais e únicos.
- [ ] CA-2: textos jurídicos presentes com versão final aprovada.
- [ ] CA-3: landmark `contentinfo` único; navs rotuladas.
- [ ] CA-4: mobile empilha sem overflow.
- [ ] CA-5: 0 links `href="#"`.

## Testes
- E2E: `tests/e2e/footer.spec.ts` — links, landmarks, mobile.
- A11y: axe 0 critical/serious.

## Dependências / Gates
- Textos jurídicos (gate externo). ADR-006 (itens de nav).

## Rastreabilidade
v1.1 §6.7 → HOME-10 → E2E → PR
