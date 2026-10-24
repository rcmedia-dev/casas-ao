# ADR-001 — Critério do selo "Verificado"
- Estado: `proposto` (⛔ bloqueante HOME-08, HOME-09)
- Contexto: v1.0 exige critério claro; v1.1 §6.5 e §12#1.
- Questão: o que significa "Verificado"? Contacto confirmado? Documento validado? Visita presencial?
- Proposta: dois níveis — `contact_verified` (telefone/agente confirmado + `checked_at`) e `document_verified` (título/documento + visita).
- Texto proposto: "Contacto verificado em <data>" / "Documento e visita verificados em <data>".
- Consequências: copy do hero e da faixa condicionada a `verification.enabled`; testes HOME-08.
- Decisão: _por registar (responsável + data)._
