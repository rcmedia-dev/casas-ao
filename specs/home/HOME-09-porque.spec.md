# HOME-09 — Faixa "Porquê casas.ao"

## Requisito (v1.1)
v1.1 §6.6: faixa de proposta de valor com 3 argumentos + prova/imagem; copy condicionada a ADRs.

## Contrato
- 3 itens com ícone + título + texto curto; sem alegações não verificáveis.
- Copy "verificados" só se `verification.enabled`; "sem intermediários" só se ADR-003 aceite; mapa/imagem só se ADR-005 aceite.
- Layout empilha em mobile; ícones decorativos (`aria-hidden`) com texto real.

## Critérios de aceitação (binários)
- [ ] CA-1: 3 itens renderizam com hierarquia de títulos correta.
- [ ] CA-2: sem ADR-001 → nenhuma menção a "verificados".
- [ ] CA-3: sem ADR-003 → nenhuma menção a "sem intermediários".
- [ ] CA-4: mobile empilha; sem overflow horizontal a 360px.
- [ ] CA-5: informação nunca só por cor/ícone.

## Testes
- Revisão de copy (checklist manual versionada em PR).
- E2E: flags on/off.
- A11y: axe; hierarquia de headings.

## Dependências / Gates
- ADR-001, ADR-002, ADR-003, ADR-005.

## Rastreabilidade
v1.1 §6.6 → HOME-09 → revisão copy + E2E → PR
