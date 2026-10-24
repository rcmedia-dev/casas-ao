# HOME-08 — Selo "Verificado" (gate bloqueante)

## Gate
⛔ Bloqueado por ADR-001 (critério de verificação). Até decisão: **não renderizar** o selo nem a copy "Imóveis verificados" (hero + faixa).

## Requisito (v1.1)
v1.1 §6.5 e §12#1: selo só com critério claro do que foi verificado e quando.

## Contrato
- Selo só aparece se `verification.badge === true` E `level` definido (`contact_verified | document_verified`).
- Clicar/focar abre explicação acessível (botão → diálogo/popover com `checked_at` e significado do nível).
- Se critério indefinido no lançamento → selo e copy ausentes (build com flag `verification.enabled=false` remove tudo).

## Critérios de aceitação (binários)
- [ ] CA-1: sem `badge`/`level` → selo não renderiza (nem espaço reservado).
- [ ] CA-2: com `badge` → explicação acessível via botão (diálogo/popover, Esc fecha, foco gerido).
- [ ] CA-3: copy do hero e da faixa condicionada ao mesmo flag `verification.enabled`.
- [ ] CA-4: `checked_at` exibida quando disponível ("verificado em <data>").

## Testes
- Unit: render condicional (`tests/unit/verified-badge.spec.ts`).
- E2E: com/sem flag; explicação acessível por teclado.

## Dependências / Gates
- **ADR-001 (bloqueante)**. HOME-07, HOME-09 dependem do flag.

## Rastreabilidade
v1.1 §6.5 + §12#1 → HOME-08 → unit + E2E → PR (bloqueado até ADR-001 aceite)
