# Plano de Implementação — Casas.ao (Próxima Fase)

> Spec de origem: "Especificação Funcional — Plataforma Casas.ao (Próxima Fase)", Dezembro 2026.
> Stack actual: Next.js 16 (Turbopack), React 19, Appwrite (TablesDB/Users/Storage) via `node-appwrite`,
> sessão própria por cookie assinada (`src/lib/session.js`), camada de dados única em `src/lib/db.js`.
> Este documento é o **plano**, não a implementação. Pagamentos estão **fora de âmbito** (fase futura, segundo a spec).

---

## 1. Diagnóstico — onde estamos hoje

| Área da spec | Estado actual | Evidência no código |
|---|---|---|
| Publicação/edição (F01) | **Parcial real** | Criar rascunho / submeter (`app/actions.js:248`, estados `rascunho`/`em_revisao`), upload de capa e fotos para o bucket (`guardarFicheiro`), editar/duplicar/inativar. Falta: validações da spec (preço>0, ≥3 fotos, descrição ≥120, contacto verificado), galeria 20 fotos com ordem/capa, compressão. |
| Moderação + selo (F02) | **Não existe** | Nenhuma fila de revisão, nenhum papel de moderador; `verification.badge: true` está **hardcoded** para todos os anúncios (`src/lib/db.js:310`). Não há registo de auditoria. |
| Leads (F03) | **Parcial real** | Criação via `POST /api/imoveis/[id]/lead` (formulário; origem pode ser `visita_agendada`), conversas (`lead_messages`) e painel do anunciante (`app/api/dashboard/leads`). Falta: estados do funil (só existe `tratado: boolean`), canais WhatsApp/telefone clicados e contados, dedupe, SLA 48h, métricas. |
| Alertas (F04) | **Demo localStorage** | Pesquisas guardadas em `src/pesquisas.js` (localStorage). Sem motor de correspondência, sem email, sem descadastro. Favoritos reais existem (`favorites`), o que serve de base para alertas de preço. |
| Visitas (F05) | **Demo localStorage** | `src/visitas.js` + `ModalVisitaLumina.jsx` guardam em localStorage; o "pedido" cria um lead com origem `visita_agendada`. Sem agenda, sem disponibilidade, sem confirmação/l​embretes. |
| Backoffice (F06) | **Não existe** | Sem rotas `/admin`, sem papéis: `profiles.tipo` é só `comprador`/`anunciante`, `is_superuser` é sempre `false` (`src/lib/db.js:1011`). |
| Notificações | **Demo localStorage** | `src/notificacoes.js` (centro de notificações do painel em localStorage). Sem email/WhatsApp/SMS — nenhum provedor no `package.json`. |
| CRM / equipa | **Demo localStorage** | `src/crm.js`, `src/equipa.js` — migrar ou descartar na Fase 3/5 conforme utilidade. |

**Conclusão:** a base (auth, CRUD de anúncios com estados iniciais, leads+conversas, favoritos, uploads) está sólida. O trabalho é: (a) fundações de permissões/auditoria/notificações, (b) fechar F01/F02/F03 sobre o backend real, (c) construir F04/F05 ligando alertas e visitas ao backend, (d) backoffice por cima de tudo isso.

---

## 2. Princípios transversais (aplicam-se a todas as fases)

1. **Fonte única de verdade:** toda a lógica nova entra em `src/lib/db.js` (ou módulo novo em `src/lib/` importado por ele), nunca em componentes. Rotas API só traduzem HTTP ↔ `db.js`.
2. **Histórico imutável, append-only:** transições de estado (anúncio, lead, visita) gravam um evento em tabela própria; nunca se apaga nem se edita um evento.
3. **Notificações por outbox:** nenhuma feature envia email/WhatsApp directamente; escreve um registo em `notificacoes` (outbox) e um worker/cron processa. Isto dá retries, registo do que foi enviado (spec F04) e permite testar sem provedor real.
4. **Permissões no servidor:** cada rota nova valida papel/existência via `getSessionUser()` + helper `requirePapel()` (Fase 0). Nunca confiar em `is_superuser` vindo de payload.
5. **Idempotência:** workers e webhooks tratam duplicados (spec F03: dedupe de leads; F04: máx. 1 email/dia).
6. **Testes por fase:** `npm run test:unit`, `test:contracts` e `test:db` (script próprio, Node puro). Cada fase termina com testes novos para as regras que introduziu.
7. **Migrações Appwrite idempotentes:** alterações ao esquema fazem-se acrescentando tabelas/colunas a `scripts/appwrite-setup.mjs` (funções `ensure*` existentes) e correndo-o; nunca editar tabelas só no painel sem registar no script.

---

## 3. Modelo de dados — alterações necessárias

### Tabelas novas
| Tabela | Campos-chave | Serve as features |
|---|---|---|
| `propriedade_eventos` | `imovel_id`, `de_estado`, `para_estado`, `autor_id`, `papel`, `nota`, `motivo`, `criado_em` | F02 auditoria, F06 histórico 24 meses |
| `notificacoes` (outbox) | `utilizador_id`, `canal` (email/whatsapp/interno), `evento`, `payload` (JSON string), `estado` (pendente/enviada/falhada), `tentativas`, `enviada_em`, `lida_em`, `aberta_em`, `respondida_em` | F03, F04, F05, transversal |
| `pesquisas_guardadas` | `utilizador_id`, `filtros` (JSON: zona, preço mín/máx, tipologia, características), `canal`, `frequencia` (imediato/diario/semanal), `ativo`, `token_descadastro`, `ultimo_envio_em` | F04 |
| `visitas` | `imovel_id`, `lead_id`, `comprador_id`, `agente_id`, `inicio` (datetime), `fim`, `estado` (pedido/confirmada/reagendada/realizada/cancelada/nao_compareceu), `motivo` | F05, F03 |
| `agenda_bloqueios` | `agente_id`, `de`, `ate`, `motivo` (férias/indisponibilidade) | F05 |
| `denuncias` | `imovel_id`, `autor_id`, `motivo`, `estado`, `decisao`, `criado_em` | F06, F02 (suspender) |
| `contacto_eventos` (opcional, pode viver em `leads`) | `imovel_id`, `canal` (whatsapp/telefone/formulario/visita), `utilizador_id`, `criado_em` | F03 métricas de clique |

### Alterações a tabelas existentes
| Tabela | Alteração | Feature |
|---|---|---|
| `profiles` | `+ papel` (comprador, anunciante, moderador, gestor_comercial, suporte, administrador), `+ verificado_em`, `+ suspenso` (bool), `+ telefone_verificado` (bool) | F06, F01, F02 |
| `properties` | `+ estado` passa a usar vocabulário completo: `rascunho`, `em_revisao`, `correcao_pedida`, `publicado`, `rejeitado`, `pausado`, `expirado` (substituir `inativo` actual); `+ selo_verificado` (bool), `+ destaque` mantém-se, `+ moderador_id`, `+ nota_correcao`, `+ motivo_rejeicao`, `+ submetido_em`, `+ publicado_em`, `+ expira_em`, `+ preco_anterior` (para alerta de descida ≥5%), `+ latitude`, `+ longitude` | F01, F02, F04, F06 |
| `leads` | `+ estado` (novo, contactado, negociacao, visita_marcada, ganho, perdido) substituindo `tratado` (manter `tratado` como espelho temporário); `+ canal`, `+ agente_id`, `+ primeira_resposta_em`, `+ campanha`, `+ deduplicado_de` | F03, F05 |
| `property_photos` | Sem mudança de esquema (já tem `ordem`, `imovel_id`); capa passa a ser uma flag derivada de `foto_capa` — ou `+ capa` (bool) para consulta simples | F01 |

> ⚠️ Nota Appwrite: criação de colunas/índices é assíncrona — o script já espera com `waitColumns`/`waitIndexes`. Novas colunas em tabelas com dados (`estado`, `tratado`) exigem backfill no script: ler linhas, mapear valor antigo→novo, gravar de volta. Testar em projecto antes de produção.

---

## 4. Fases de implementação

Ordem pensada por dependências: fundações primeiro (Fase 0), depois o ciclo publicar→moderar→contactar, depois alertas/visitas, e o backoffice fecha por cima. **Esforço estimado para 1 dev** (dias úteis, inclui testes).

### Fase 0 — Fundações: papéis, auditoria e outbox · ~4–6 dias
*Pré-requisito de tudo o resto. Sem isto, moderação e backoffice nascem sem segurança nem rasto.*

- `profiles.papel` + backfill; helper `requirePapel(user, [...])` em `src/lib/session.js` (ou módulo novo `src/lib/permissoes.js`); expor `papel` em `getSessionUser()`/`toUser()`.
- `propriedade_eventos`: registar **todas** as transições de estado actuais (criar, editar, inativar, duplicar) a partir de `db.js`/`app/actions.js`.
- Tabela `notificacoes` (outbox) + `criarNotificacao()` em `db.js`; worker interno `processarNotificacoes()` chamado por endpoint cron protegido (ver Decisões §6); canal `interno` alimenta já o centro de notificações real, substituindo `src/notificacoes.js` (localStorage) — manter a UI, trocar a fonte.
- Endpoint `GET /api/notificacoes` + `POST /api/notificacoes/[id]/ler`.
- Segredo de sessão: mover o default hardcoded de `src/lib/session.js` para `SESSION_SECRET` obrigatório em produção.

**Aceitação:** utilizador sem papel de staff recebe 403 nas rotas novas; cada mudança de estado gera evento; notificação interna aparece no painel de outro utilizador (não só no próprio browser).

### Fase 1 — Publicação completa (F01) · ~5–8 dias
- Vocabulário de estados completo (migração `inativo`→`pausado`, novos estados) em `db.js`, `app/actions.js` e no script de esquema; regras de transição centralizadas (`TRANSICOES` em `db.js`): quem pode ir de X→Y.
- Validações de submissão no servidor (bloqueiam `em_revisao`): preço > 0, descrição ≥ 120 caracteres, ≥ 3 fotos com capa, tipologia/área/quartos coerentes, telefone do anunciante verificado.
- Galeria: upload até 20 fotos (reutiliza `property_photos` já existente), ordenação e definição de capa na UI de edição (`app/anuncio/[id]`, `app/anunciar`); compressão no cliente antes do upload e/ou redimensionamento no servidor; remover EXIF (ver Decisões).
- Gestor de anúncios: editar, duplicar (já existe), pausar/retomar, renovar (repõe `publicado_em`), arquivar (= pausado + fora das pesquisas públicas) — acções já meio existentes em `app/actions.js`, ligadas às novas transições.
- Localização por mapa: gravar `latitude/longitude` a partir do mapa já usado em `/api/imoveis/mapa`.

**Aceitação:** submeter anúncio inválido falha com erros accionáveis por campo; rascunho sobrevive a reload e a outro dispositivo (está na Appwrite, não no browser); só `publicado`/`pausado` aparecem nas rotas públicas.

### Fase 2 — Moderação e selo (F02) + fila do backoffice mínimo (F06-parcial) · ~5–7 dias
- Fila de revisão: ecrã `/admin/moderacao` (só `administrador`/`moderador`) com anúncios em `em_revisao`, ordenados por `submetido_em`; painel de detalhe com fotos/dados/contacto.
- Acções: **Aprovar** (→ `publicado`, opcionalmente com `destaque`; só aqui se liga o selo), **Pedir correção** (→ `correcao_pedida`, nota obrigatória), **Rejeitar** (motivo tipificado da spec), **Suspender** (de `publicado` → `pausado` com motivo, a partir de denúncia), **Atribuir** (`moderador_id`).
- Selo real: `properties.selo_verificado` só `true` após aprovação; `mapProperty()` deixa de hardcoded e passa a reflectir o campo (e contacto verificado).
- Auditoria completa via `propriedade_eventos` (autor, de→para, nota, motivo); histórico visível no detalhe do anúncio no backoffice (retenção 24 meses = regra de consulta, não apagar antes).
- SLA 24h: listar atrasados na fila; notificação interna ao anunciante em cada decisão (Fase 0).

**Aceitação:** anunciante não aprova o próprio anúncio; rejeição sem motivo tipificado é recusada pelo servidor; todo o percurso rascunho→publicado é reconstruível a partir dos eventos.

### Fase 3 — Leads 2.0 (F03) · ~5–7 dias
- Nova máquina de estados do lead + transições no painel do anunciante/agente (`app/anuncios/contactos`, `app/api/dashboard/leads`): Novo → Contactado → Em negociação → Visita marcada → Ganho/Perdido (com motivo de perda).
- Canais medidos: cliques WhatsApp (`wa.me` já usado na página do imóvel) e telefone (`tel:`) registam evento via `POST /api/imoveis/[id]/contacto-evento` **antes** de abrir o canal; formulário e pedido de visita continuam a criar lead.
- Dedupe: mesmo contacto (email ou telefone normalizado) + mesmo imóvel em janela curta → agrega no lead existente (incrementa contador, não cria novo).
- SLA 48h: job/cron marca leads `novo` há >48h e volta à fila do responsável/equipa; notificação interna ao responsável.
- Visibilidade: dados do interessado só para responsável (dono do imóvel/agente atribuído) — validar no servidor em todas as rotas de leads já existentes.
- Métricas por imóvel (página `app/anuncios/estatisticas`): recebidos/respondidos, cliques por canal, tempo até 1ª resposta, taxa visita/contactos — calculadas de `leads` + `contacto_eventos`; canal/campanha (`utm_*` via query) gravados na criação.
- Substituir o CRM demo (`src/crm.js`, localStorage) pelo estado real do lead + notas em `lead_messages`; descartar o resto do demo se não tiver par no backend.

**Aceitação:** clique WhatsApp conta como intenção mesmo sem formulário; duplicado do mesmo telefone não cria 2 leads; lead parado >48h aparece sinalizado ao responsável.

### Fase 4 — Alertas (F04) · ~4–6 dias (+ desbloqueio de email)
- `pesquisas_guardadas` no backend: CRUD em `GET/POST/DELETE /api/pesquisas` (a partir dos filtros já usados em `/api/imoveis`), substituir `src/pesquisas.js`.
- Motor de correspondência (cron diário + sob eventos): para cada pesquisa activa, corre `queryProperties()` com os filtros guardados comparando com o que já foi enviado (cursor `ultimo_envio_em` / registo de envios); descendentes de preço: em `updateProperty`, se `preco` cai ≥5% face a `preco_anterior` e há favoritos/pesquisas activas → evento imediato; actualizações (fotos/descrição) → resumo semanal.
- Preferências: canal e frequência por pesquisa/utilizador; **máx. 1 email/dia/utilizador** com agrupamento (o worker da Fase 0 agrega por utilizador/dia); descadastro em 1 clique via token (`GET /api/pesquisas/descancelar?token=…`, sem login); registos de envio/abertura/clique na outbox (webhooks do provedor, ver §6).
- WhatsApp só com consentimento explícito (`profiles.telefone` + flag de opt-in nova).

**Aceitação:** utilizador recebe no máximo 1 email/dia mesmo com 3 pesquisas com resultados; link de descadastro funciona sem sessão; descida de 5% num favorito dispara 1 alerta imediato.

### Fase 5 — Visitas (F05) · ~6–9 dias
- Tabela `visitas` + `agenda_bloqueios`; API: `POST /api/visitas` (pedido), `GET /api/visitas/disponibilidade?agente_id&data` (só horários livres), acções confirmar/recusar-propor-alternativa/cancelar/concluir/falta.
- Regras no servidor: antecedência 2h–30 dias; máx. 3 visitas/bloco 2h por agente; sem sobreposição do mesmo imóvel; bloqueios respeitados; cancelamento pelo interessado até 4h antes.
- Confirmação: actualiza `lead.estado = visita_marcada` (Fase 3); reagendar cria novo registo ligado ao anterior (histórico preservado).
- Lembretes 24h e 2h antes via outbox+cron (Fase 0/4); evento de calendário (.ics) anexado ao email de confirmação.
- Substituir `src/visitas.js` (localStorage) e `ModalVisitaLumina.jsx` pela API real; slots gerados a partir da agenda do agente em vez de `slotsSugeridos()` fixo.

**Aceitação:** dois pedidos para o mesmo horário do mesmo imóvel não coexistem confirmados; visita confirmada muda o estado do lead; lembretes gerados às 24h/2h mesmo com o browser fechado.

### Fase 6 — Backoffice completo (F06) · ~7–10 dias
- Layout `/admin` com permissões por papel (Fase 0): módulos Utilizadores, Anúncios (fila já feita na Fase 2; aqui edição/destaque/expiração pela equipa), Agentes, Imobiliárias, Denúncias (tabela nova + triagem), Conteúdos, Métricas, Configurações.
- Papéis finais: `administrador` (total), `moderador` (anúncios/denúncias/selos), `gestor_comercial` (agentes/imobiliárias/destaques), `suporte` (leitura de leads/contactos). `requirePapel()` em cada rota; UI esconde o que o papel não pode fazer (só cosmético — a segurança é no servidor).
- Denúncias: botão já existe na página do imóvel em modo demo (`AcoesComprador.jsx`) → passa a gravar em `denuncias`; triagem no backoffice pode suspender o anúncio (Fase 2).
- Métricas/funil: agregações sobre `leads`, `visitas`, `propriedade_eventos` (publicados/dia, tempo de moderação, conversão contacto→visita→ganho).
- Configurações: categorias/características/distritos já são dados (`features`, `locations`) — ecrãs de gestão CRUD simples; planos (só leitura de momento, pagamentos fora de âmbito).
- Segurança: 2FA do staff e rate-limit de login (ver Decisões — Appwrite Auth suporta MFA; avaliar na implementação).

**Aceitação:** utilizador `suporte` lê leads mas recebe 403 ao editar; moderador não acede a configurações; cada acção destrutiva no backoffice gera evento de auditoria.

### Transversal contínuo (não é fase, acompanha todas)
- **Email/WhatsApp:** integrar provedor apenas na Fase 4 (e lembretes na 5), sempre atrás da outbox da Fase 0 — trocar de provedor depois não toca nas features.
- **Imagens:** compressão + remoção de EXIF na Fase 1; CDN = URLs do bucket já servidas via `publicFileUrl()`.
- **Observabilidade:** logs estruturados nas rotas novas, contadores da outbox (pendentes/falhadas) visíveis no backoffice (Fase 6), alertas se a fila de moderação exceder o SLA.
- **Privacidade:** eliminação lógica (`suspenso`/estado em vez de apagar), retenção de dados pessoais definida por tabela (eventos 24 meses; leads/anúncios segundo política a escrever nas páginas legais já existentes).

---

## 5. Resumo de esforço e ordem

| Fase | Entrega | Dias (1 dev) | Depende de |
|---|---|---|---|
| 0 | Papéis, auditoria, outbox de notificações | 4–6 | — |
| 1 | Publicação completa com validações e galeria | 5–8 | 0 |
| 2 | Moderação, selo real, fila mínima | 5–7 | 0, 1 |
| 3 | Leads com funil, canais, SLA, métricas | 5–7 | 0 |
| 4 | Alertas (pesquisas guardadas + motor) | 4–6 | 0, 3 (email) |
| 5 | Visitas com agenda real | 6–9 | 0, 3 |
| 6 | Backoffice completo | 7–10 | 0, 2, 3 |
| **Total** | | **~36–53 dias úteis** | |

Riscos principais: aprovação/verificação de conta WhatsApp Business e entregabilidade de email (domínio/SPF/DKIM) têm prazos externos — começar o registo dos provedores **em paralelo com a Fase 1**; criação assíncrona de colunas Appwrite em tabelas com dados; a migração de estados (`inativo`→`pausado`, `tratado`→`estado`) toca em código já em produção — fazer com backfill e janela de testes.

---

## 6. Decisões em aberto (tomar antes da fase indicada)

1. **Provedor de email transacional** (antes da Fase 4): a pesquisar — o catálogo interno consultado não tem fornecedor de email. Critérios: free tier, webhooks de abertura/clique, domínio próprio, preço em EUR. *Recomendação por omissão:* começar com o provedor que o allowlist do projecto já tiver; a outbox da Fase 0 isola a troca.
2. **WhatsApp Business API** (antes da Fase 4): idem — nenhum provedor no catálogo consultado. Avaliar API oficial (Meta Cloud) vs BSP; templates de utilidade aprovados previamente; opt-in obrigatório para +244.
3. **Cron/worker:** onde corre `processarNotificacoes`, motor de alertas e lembretes? Opções: endpoint `/api/cron/*` protegido por segredo chamado por um agendador externo (simples, sem nova infra), ou Appwrite Functions. *Omissão recomendada:* endpoint cron + agendador externo na Fase 0; migrar se o volume exigir.
4. **Compressão/EXIF de imagem:** no browser (antes do upload, sem custo de servidor) vs no servidor. *Omissão:* browser na Fase 1, servidor só se forem exigidas dimensões exactas.
5. **2FA do backoffice:** MFA do Appwrite Auth vs TOTP próprio. Decidir na Fase 6; mínimo aceitável: papéis + `SESSION_SECRET` forte + rate-limit no login.

---

## 7. Fora de âmbito desta fase

- Pagamentos/subscrições cobradas (planos ficam como registo visual até à fase própria).
- SMS (spec adia); app mobile nativa; assinatura electrónica de contratos.
- Migração dos demos `localStorage` que não tenham par nesta spec (`src/equipa.js`, `src/planos.js`, `src/historico.js`): só migrar se a Fase 5/6 os reclamar; caso contrário, remover na limpeza final para não haver duas fontes de verdade.
