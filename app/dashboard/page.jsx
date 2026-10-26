/* Dashboard casas.ao — versão 11 "gestor harmonizado" implementada:
   header branco único (marca, nav com estado ativo, ações e CTA), tab "Hoje" com duas colunas
   (conversas prioritárias à esquerda; visitas, alertas com interruptor e recomendações à direita),
   mais tabs profunda: anúncios (F2), conversas/visitas (F3), plano/equipa (F4) e conta.
   Demo local: localStorage + fakerPT_PT. */
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fakerPT_PT as faker } from "@faker-js/faker";
import { readLocalUser, clearLocalUser, saveLocalUser, tipoNormalizado } from "../../src/auth";
import { readMeusAnuncios, removerAnuncio, duplicarAnuncio, setDestaque, destaqueAtivo } from "../../src/anuncios";
import { estatisticasPorAnuncio } from "../../src/estatisticas";
import { readPesquisas, removerPesquisa, contarResultados, definirAlertaPesquisa } from "../../src/pesquisas";
import { idsFavoritos } from "../../src/favoritos";
import { threadsDe, responder, marcarLida, threadsNaoLidasDe, criarThread } from "../../src/mensagens";
import { visitasDe, mudarEstadoVisita, pedirVisita } from "../../src/visitas";
import { notificacoesDe, naoLidasConta, marcarTodasLidas, addNotificacao } from "../../src/notificacoes";
import { equipaDe, addMembro, removerMembro } from "../../src/equipa";
import { PLANOS, planoPorId, definirPlano, faturasDemo } from "../../src/planos";
import { idsVistos } from "../../src/historico";
import { lerCrm, guardarCrm } from "../../src/crm";
import ListingGrid from "../../src/components/ListingGrid";
import { BellIcon, ClockIcon, PlusIcon, CheckIcon, XMarkIcon } from "../../src/components/icons";
import { listings } from "../../src/data.js";

const fmtKz = (n) => new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(n) + " Kz";
const ANUNCIANTE_DEMO = "demo-anunciante@casas.ao";
const iniciais = (nome) => {
  const partes = (nome || "U").trim().split(/\s+/).filter(Boolean);
  if (partes.length < 2) return (partes[0] || "U")[0].toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
};

/* ---------- Sino de notificações ---------- */
function Sino({ email }) {
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState(() => notificacoesDe(email));

  useEffect(() => {
    setLista(notificacoesDe(email));
    if (!aberto) return;
    const t = setInterval(() => setLista(notificacoesDe(email)), 3000);
    return () => clearInterval(t);
  }, [email, aberto]);

  const nLidas = naoLidasConta(email);

  return (
    <div className="dsino">
      <button className="dsino-btn" type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} aria-label="Notificações">
        <BellIcon className="dsino-ico" />
        {nLidas > 0 && <span className="dsino-badge" aria-label={`${nLidas} novas`}>{nLidas}</span>}
      </button>
      {aberto && (
        <div className="dsino-painel" role="dialog" aria-label="Notificações">
          <div className="dsino-topo">
            <b>Notificações</b>
            <button type="button" onClick={() => { marcarTodasLidas(email); setLista(notificacoesDe(email)); }}>Marca lidas</button>
          </div>
          {lista.length === 0 ? (
            <p className="dsino-vazio">Sem novidades por agora.</p>
          ) : (
            <ul className="dsino-lista">
              {lista.map((n) => (
                <li key={n.id} className={n.lida ? "" : "nova"}>
                  <span aria-hidden="true">{n.icone}</span>
                  <span>{n.texto}</span>
                  <time>{new Date(n.ts).toLocaleDateString("pt-AO", { day: "2-digit", month: "short" })}</time>
                </li>
              ))}
            </ul>
          )}
          <button className="dsino-fechar" type="button" onClick={() => setAberto(false)}>Fechar</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Menu do utilizador (avatar canto direito) ---------- */
function MenuUser({ user }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener("mousedown", fechar);
    return () => document.removeEventListener("mousedown", fechar);
  }, [aberto]);

  const sair = () => {
    setAberto(false);
    clearLocalUser();
    router.push("/");
  };

  return (
    <div className="duser" ref={ref}>
      <button className="dash-userchip" type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} aria-haspopup="menu" aria-label="Menu da conta">
        <span className="dash-avatar" aria-hidden="true">{iniciais(user.nome)}</span>
        <span className="du-nome">{user.nome || "Utilizador"}</span>
        <span className="duser-caret" aria-hidden="true">▾</span>
      </button>
      {aberto && (
        <div className="duser-pan" role="menu" aria-label="Menu da conta">
          <div className="duser-info">
            <b>{user.nome || "Utilizador"}</b>
            <span>{user.email}</span>
          </div>
          <button className="duser-item" type="button" role="menuitem" onClick={sair}>Sair</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Tab "Hoje" (v11: gestor harmonizado) ---------- */
function TabHoje({ user, irPara }) {
  const modoA = user.tipo === "anunciante";
  const meus = readMeusAnuncios(user.email);
  const pesq = readPesquisas();
  const threads = threadsDe(user.email);
  const naoLidas = threadsNaoLidasDe(user.email);
  const visitas = visitasDe(user.email);
  const visitPend = visitas.filter((v) => v.estado === "pedida");

  const [versao, setVersao] = useState(0);
  const [recs] = useState(() => faker.helpers.shuffle(listings).slice(0, 3).map((l) => ({ l, motivo: faker.person.jobArea() })));
  const [matches] = useState(() => faker.number.int({ min: 3, max: 24 }));

  const atualiza = () => setVersao((v) => v + 1);

  /* fila priorizada: não lidas primeiro */
  const fila = [...threads].sort((a, b) => {
    const na = naoLidas.some((x) => x.id === a.id) ? 0 : 1;
    const nb = naoLidas.some((x) => x.id === b.id) ? 0 : 1;
    return na - nb;
  });

  const stat1 = modoA ? meus.filter((a) => a.estado === "Publicado").length : idsFavoritos().length;
  const stat1lbl = modoA ? "anúncios ativos" : "imóveis favoritos";

  return (
    <>
      <div className="hoje-stats">
        <div className="dash-stat"><strong>{stat1}</strong><span>{stat1lbl}</span></div>
        <div className="dash-stat"><strong>{naoLidas.length}</strong><span>mensagens por responder</span></div>
        <div className="dash-stat"><strong>{visitPend.length}</strong><span>visitas a resolver</span></div>
        <div className="dash-stat"><strong>{matches}</strong><span>novos matches</span></div>
      </div>

      <div className="hoje-cols">
        <div>
          <h2 className="dash-h2">
            Conversas
            <span className="dash-badge">gestor de conversas</span>
          </h2>
          {fila.length === 0 ? (
            <div className="dash-vazio">
              <strong>Sem conversas ainda.</strong>
              <span>Abre um imóvel e envia mensagem — ou carrega um exemplo em demo.</span>
              <button className="dash-btn prim" type="button" onClick={() => irPara("mensagens")}>Abrir conversas</button>
            </div>
          ) : (
            <>
              <div className="dash-lista">
                {fila.slice(0, 3).map((t) => {
                  const nova = naoLidas.some((x) => x.id === t.id);
                  const ultima = t.msgs[t.msgs.length - 1];
                  const estado = nova ? <span className="dash-estado dest">responde</span> : <span className="dash-estado">em dia</span>;
                  return (
                    <button className="dthr-row" type="button" key={t.id} onClick={() => irPara("mensagens", t.id)}>
                      <div className="dash-ischip" aria-hidden="true">✉</div>
                      <div className="dash-info">
                        <strong>{t.comprador?.email?.toLowerCase() === user.email?.toLowerCase() ? (t.anunciante?.nome || "Anunciante") : (t.comprador?.nome || "Comprador")}</strong>
                        <span>{t.imovel?.titulo} · {(ultima?.texto || "").slice(0, 46)}{(ultima?.texto || "").length > 46 ? "…" : ""}</span>
                      </div>
                      {estado}
                    </button>
                  );
                })}
              </div>
              <button className="dash-mini" type="button" onClick={() => irPara("mensagens")}>Ver todas as conversas →</button>
            </>
          )}
        </div>

        <div>
          <h2 className="dash-h2">
            Visitas
            <span className="dash-badge">{visitPend.length} a resolver</span>
          </h2>
          {visitas.length === 0 ? (
            <p className="dash-sub">Sem visitas na agenda neste momento.</p>
          ) : (
            <div className="dash-lista">
              {visitas.slice(0, 2).map((v) => {
                const souA = (v.anuncianteEmail || "").toLowerCase() === user.email?.toLowerCase();
                return (
                  <div
                    className="dash-row clicavel"
                    key={v.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => irPara("visitas", v.id)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); irPara("visitas", v.id); } }}
                    aria-label={`Abrir visita de ${v.slot} na agenda`}
                  >
                    <div className="dash-info">
                      <strong>{v.slot}</strong>
                      <span>{souA ? v.compradorNome : v.anuncianteEmail} · {v.imovel?.titulo}</span>
                    </div>
                    <div className="dash-dir">
                      <span className={`dash-estado${v.estado === "confirmada" ? " ok" : ""}`}>{v.estado === "pedida" ? "pedida" : v.estado}</span>
                      {v.estado === "pedida" && souA && (
                        <button className="dash-mini" type="button" onClick={(e) => { e.stopPropagation(); mudarEstadoVisita(v.id, "confirmada"); addNotificacao(v.compradorEmail, `Visita confirmada: ${v.imovel?.titulo} (${v.slot}).`, "✓"); atualiza(); }}>Confirmar</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <h2 className="dash-h2">
            Alertas automáticos
            <span className="dash-badge">por e-mail (demo)</span>
            <button className="dash-mini" type="button" onClick={() => irPara("alertas")}>Gerir</button>
          </h2>
          {pesq.length === 0 ? (
            <p className="dash-sub">Guarda uma pesquisa em /imoveis para receber alertas.</p>
          ) : (
            pesq.slice(0, 2).map((p) => (
              <div className="dash-row alerta-row" key={p.id}>
                <div className="dash-info">
                  <strong>{p.label}</strong>
                  <span>+{contarResultados(p.dados)} compatíveis hoje</span>
                </div>
                <button
                  type="button"
                  className={`sw ${p.alerta ? "" : "off"}`}
                  role="switch"
                  aria-checked={Boolean(p.alerta)}
                  aria-label={`Alerta: ${p.label}`}
                  onClick={() => { definirAlertaPesquisa(p.id, !p.alerta); atualiza(); }}
                >
                  <i aria-hidden="true"></i>
                  {p.alerta ? "ativo" : "desligado"}
                </button>
              </div>
            ))
          )}

          <h2 className="dash-h2">
            Recomendações para ti
            <span className="dash-badge">equipa casas.ao</span>
          </h2>
          {recs.map(({ l }) => (
            <Link className="dash-row rec-row clicavel" key={l.id} href={`/app?imovel=${l.id}`} aria-label={`${l.title} — abrir detalhes do imóvel`}>
              <img className="rec-foto" src={l.cover_image?.url || ""} alt={l.cover_image?.alt || l.title} loading="lazy" />
              <div className="dash-info">
                <strong>{l.title}</strong>
                <span>{l.location.label} · o teu bairro tem procura</span>
              </div>
              <span className="dash-btn">Ver</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- alertas com toggles (tab própria) ---------- */
function TabAlertas({ user }) {
  const [pesquisas, setPesquisas] = useState(readPesquisas());
  const atualiza = () => setPesquisas(readPesquisas());

  return (
    <>
      <p className="dash-sub">Alertas automáticos das tuas pesquisas guardadas — avisamos quando entra imóvel novo que bate certo (demo local).</p>
      {pesquisas.length === 0 ? (
        <div className="dash-vazio">
          <strong>Nenhuma pesquisa guardada.</strong>
          <span>Nos resultados com filtros ativos usa o botão "Guardar pesquisa".</span>
          <Link className="dash-btn prim" href="/app">Ir aos imóveis</Link>
        </div>
      ) : (
        <div className="dash-lista">
          {pesquisas.map((p) => (
            <article className="dash-row alerta-row" key={p.id}>
              <div className="dash-ischip alt" aria-hidden="true">✉</div>
              <div className="dash-info">
                <strong>{p.label}</strong>
                <span>{contarResultados(p.dados)} resultado(s) hoje</span>
              </div>
              <div className="dash-dir">
                <button type="button" className={`sw ${p.alerta ? "" : "off"}`} role="switch" aria-checked={Boolean(p.alerta)} aria-label={`Alerta: ${p.label}`} onClick={() => { definirAlertaPesquisa(p.id, !p.alerta); addNotificacao(user.email, p.alerta ? `Alerta desligado: ${p.label}.` : `Alerta ativado: ${p.label}.`, "▣"); atualiza(); }}>
                  <i aria-hidden="true"></i>
                  {p.alerta ? "ativo" : "desligado"}
                </button>
                <Link className="dash-btn" href="/app">Ver</Link>
                <button className="dash-mini" type="button" onClick={() => { removerPesquisa(p.id); atualiza(); }}>Apagar</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- Tab Conversas — Assistente de Vendas (estilo WhatsApp + CRM) ---------- */
const FASES_CONVERSA = ["1. Novo Contacto", "2. A Conversar", "3. Visita Marcada", "4. Proposta", "5. Fechado"];
const TEMP_ICONS = { quente: "ph-fire", morno: "ph-sun", frio: "ph-snowflake" };
const SUGESTOES = [
  "Podemos marcar uma visita ao imóvel no sábado às 10:00, serve-te?",
  "Consigo organizar mais fotos e vídeos ainda hoje. Queres ver?",
  "O preço está aberto a negociação. Enviei a proposta ao proprietário.",
];

function TabMensagens({ user, foco }) {
  const eAnunciante = tipoNormalizado(user.tipo) === "anunciante";
  const [threads, setThreads] = useState(threadsDe(user.email));
  const [aberta, setAberta] = useState(null);
  const [texto, setTexto] = useState("");
  const [busca, setBusca] = useState("");
  const [crm, setCrm] = useState(null);
  const [crmAberta, setCrmAberta] = useState(false);

  useEffect(() => {
    if (!foco) return;
    const t = threadsDe(user.email).find((x) => x.id === foco);
    if (!t) return;
    marcarLida(t.id, user.email);
    setAberta(foco);
    setThreads(threadsDe(user.email));
  }, [foco, user.email]);

  useEffect(() => {
    if (!aberta) { setCrm(null); return; }
    setCrm(lerCrm(aberta));
  }, [aberta]);

  const abrir = (t) => {
    marcarLida(t.id, user.email);
    setAberta(t.id);
    setThreads(threadsDe(user.email));
  };

  const papelUser = (t) => (t.comprador?.email?.toLowerCase() === user.email?.toLowerCase() ? "comprador" : "anunciante");
  const outraParte = (t) => (papelUser(t) === "comprador" ? t.anunciante?.nome || "Anunciante" : t.comprador?.nome || "Comprador");

  const carregarDemo = () => {
    const meus = readMeusAnuncios(user.email);
    const pool = meus.length
      ? meus.map((a) => ({ id: `user-${a.id}`, titulo: a.titulo }))
      : listings.map((l) => ({ id: l.id, titulo: l.title }));
    for (let i = 0; i < 2; i++) {
      const imv = pool[(i * 2) % pool.length];
      criarThread({
        imovel: imv,
        comprador: { email: faker.internet.email().toLowerCase(), nome: faker.person.fullName() },
        anunciante: { email: user.email, nome: user.nome || "Anunciante" },
        texto: faker.lorem.sentences(2),
      });
    }
    addNotificacao(user.email, "Chegaram 2 novas mensagens de compradores.", "✉");
    setThreads(threadsDe(user.email));
  };

  const enviar = () => {
    if (!texto.trim() || !aberta) return;
    responder(aberta, papelUser(threads.find((t) => t.id === aberta)), user.email, texto);
    setTexto("");
    setThreads(threadsDe(user.email));
  };

  const tAbrir = threads.find((x) => x.id === aberta);

  const atCrm = (patch) => {
    if (!aberta) return;
    setCrm((prev) => {
      const nx = { ...prev, ...patch };
      guardarCrm(aberta, nx);
      return nx;
    });
  };
  const atPerfil = (patch) => {
    if (!aberta) return;
    setCrm((prev) => {
      const nx = { ...prev, perfil: { ...prev.perfil, ...patch } };
      guardarCrm(aberta, nx);
      return nx;
    });
  };
  const concluirProx = () => { if (crm?.prox) { atCrm({ prox: null }); setTexto(""); } };

  const agendarVisita = () => {
    if (!tAbrir) return;
    const imv = listings.find((x) => x.id === tAbrir.imovel?.id) || listings.find((x) => `user-${x.id}` === tAbrir.imovel?.id) || tAbrir.imovel || { id: "", titulo: "Imóvel em conversa" };
    const souComprador = papelUser(tAbrir) === "comprador";
    pedirVisita({
      imovel: imv,
      comprador: souComprador ? { email: user.email, nome: user.nome || "Comprador" } : tAbrir.comprador || { email: user.email, nome: user.nome || "Comprador" },
      anuncianteEmail: souComprador ? (tAbrir.anunciante?.email || user.email) : user.email,
      slot: "a combinar",
    });
    addNotificacao(user.email, `Visita a combinar com ${outraParte(tAbrir)} (${tAbrir.imovel?.titulo || "imóvel"}).`, "✓");
  };

  const visiveis = threads.filter((t) => !busca || outraParte(t).toLowerCase().includes(busca.toLowerCase()) || (t.imovel?.titulo || "").toLowerCase().includes(busca.toLowerCase()));

  return (
    <>
      {threads.length === 0 ? (
        <div className="dash-vazio">
          <strong>Sem conversas ainda.</strong>
          <span>Abre um imóvel e envia mensagem — ou carrega um exemplo em demo.</span>
          <button className="dash-btn prim" type="button" onClick={carregarDemo}>Carregar conversas de exemplo</button>
        </div>
      ) : (
        <div className={"cm-shell" + (crmAberta ? " crm-aberta" : "") + (eAnunciante ? "" : " sem-crm")}>
          {/* LISTA */}
          <section className="cm-lista" aria-label="Lista de conversas">
            <div className="cm-lb-head">
              <h3>{eAnunciante ? "Clientes" : "Conversas"} <span>{visiveis.length}</span></h3>
              <div className="cm-busca">
                <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
                <input type="search" placeholder="Procurar cliente ou imóvel..." aria-label="Procurar conversa" value={busca} onChange={(e) => setBusca(e.target.value)} />
              </div>
            </div>
            <div className="cm-itens" role="list">
              {visiveis.map((t) => {
                const nova = threadsNaoLidasDe(user.email).some((x) => x.id === t.id);
                const cr = lerCrm(t.id);
                const ultima = t.msgs[t.msgs.length - 1];
                const txt = ultima?.texto || "";
                const snip = (papelUser(t) === (ultima?.de || "") ? "Tu: " : "") + txt.slice(0, 46) + (txt.length > 46 ? "…" : "");
                return (
                  <button className={"cm-conv" + (aberta === t.id ? " on" : "")} type="button" key={t.id} onClick={() => abrir(t)} aria-current={aberta === t.id ? "true" : undefined}>
                    <span className={"cm-avatar " + (cr.temp || "morno")}>{iniciais(outraParte(t))}</span>
                    <span className="cm-tudo">
                      <span className="cm-l1">
                        <b>{outraParte(t)}</b>
                        <time>{new Date(ultima?.ts || Date.now()).toLocaleDateString("pt-AO", { day: "2-digit", month: "short" })}</time>
                      </span>
                      <span className="cm-l2">
                        <span className="cm-snip">{t.imovel?.titulo} — {snip}</span>
                        {nova && <span className="cm-badge" aria-label="Não lida">●</span>}
                      </span>
                    </span>
                  </button>
                );
              })}
              {visiveis.length === 0 && <p className="cm-sem">Nenhuma conversa corresponde à procura.</p>}
            </div>
          </section>

          {/* CHAT */}
          <section className="cm-chat" aria-label="Conversa">
            <div className="cm-progresso" role="tablist" aria-label="Fases da conversa">
              {eAnunciante && FASES_CONVERSA.map((f, i) => (
                <button key={f} type="button" className={"cm-passo" + (crm && i < crm.fase ? " done" : "") + (crm && i === crm.fase ? " atual" : "")} onClick={() => atCrm({ fase: i })} aria-pressed={crm?.fase === i}>
                  <span className="cm-passo-bar"></span>
                  <span className="cm-passo-txt"><i className="ph ph-check-circle" aria-hidden="true"></i>{f}</span>
                </button>
              ))}
            </div>

            {tAbrir ? (
              <>
                <div className="cm-chat-topo">
                  <span className={"cm-avatar " + (crm?.temp || "morno")}>{iniciais(outraParte(tAbrir))}</span>
                  <div className="cm-quemo">
                    <b>{outraParte(tAbrir)}</b>
                    <small><i className="ph ph-house-line" aria-hidden="true"></i>{tAbrir.imovel?.titulo}</small>
                  </div>
                  <div className="cm-acoes">
                    {eAnunciante && <span className={"cm-pill " + (crm?.temp || "morno")}><i className={"ph " + TEMP_ICONS[crm?.temp || "morno"]} aria-hidden="true"></i>{crm?.temp || "morno"}</span>}
                    <button className="dash-btn mini verde" type="button" onClick={agendarVisita}><i className="ph ph-calendar-plus" aria-hidden="true"></i>Agendar</button>
                    {eAnunciante && <button className="dash-btn mini" type="button" onClick={() => setCrmAberta(!crmAberta)} aria-expanded={crmAberta}><i className="ph ph-magic-wand" aria-hidden="true"></i>Assistente</button>}
                  </div>
                </div>

                <div className="cm-fundo">
                  {/* resumo — onde ficámos (apenas anunciante) */}
                  {eAnunciante && (
                    <aside className="cm-resumo">
                      <h4><i className="ph ph-info" aria-hidden="true"></i>Onde ficámos</h4>
                      {(crm?.resumo || []).length === 0 && <p className="cm-resumo-vazio">Sem anotações — usa o assistente à direita.</p>}
                      <ul>{(crm?.resumo || []).map((r) => (
                        <li key={r.txt}><i className="ph ph-record" aria-hidden="true"></i>{r.txt}</li>
                      ))}</ul>
                      {crm?.prox ? (
                        <div className="cm-proximo">
                          <i className="ph ph-flag-fill" aria-hidden="true"></i>
                          <b>{crm.prox.dia}</b>
                          <span>{crm.prox.txt}</span>
                          <button type="button" onClick={concluirProx} title="Marcar como feito" aria-label="Marcar próximo passo como feito"><i className="ph ph-check" aria-hidden="true"></i></button>
                        </div>
                      ) : (
                        <p className="cm-proximo-vazio"><i className="ph ph-check-circle" aria-hidden="true"></i>Nenhuma ação pendente.</p>
                      )}
                    </aside>
                  )}
                  <div className="cm-msgs">
                    {tAbrir.msgs.map((m, i) => (
                      <div className={"cm-fila " + (m.de === papelUser(tAbrir) ? "pra" : "")} key={i}>
                        <div className="cm-bub">
                          {m.auto ? <small>Resposta automática (demo)</small> : m.de !== papelUser(tAbrir) && <small>{m.de === "comprador" ? tAbrir.comprador?.nome : tAbrir.anunciante?.nome}</small>}
                          <p>{m.texto}</p>
                          <time>{new Date(m.ts).toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" })}<i className="ph ph-check-all" aria-hidden="true"></i></time>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <footer className="cm-composer">
                  <div className="cm-sugestoes">
                    {SUGESTOES.map((s) => (
                      <button key={s} type="button" onClick={() => { setTexto(s); }}><i className="ph ph-chats-circle" aria-hidden="true"></i>{s.slice(0, 22)}…</button>
                    ))}
                  </div>
                  <div className="cm-envio">
                    <input className="dfield" type="text" placeholder="Escreve a tua mensagem..." value={texto} maxLength="600" onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") enviar(); }} aria-label="Mensagem" />
                    <button className="dash-btn prim" type="button" onClick={enviar} disabled={!texto.trim()}><i className="ph-fill ph-paper-plane-tilt" aria-hidden="true"></i>Enviar</button>
                  </div>
                </footer>
              </>
            ) : (
              <div className="cm-chat-vazio">
                <b>Escolhe uma conversa</b>
                <span>Toca numa conversa na lista para leres e responderes.</span>
              </div>
            )}
          </section>

          {/* ASSISTENTE / CRM — apenas para anunciante */}
          {eAnunciante && (
            <aside className={"cm-crm" + (crmAberta ? " aberta" : "")} aria-label="Assistente de negócio">
            <div className="cm-crm-head">
              <h3><i className="ph ph-magic-wand" aria-hidden="true"></i>Assistente de Negócio</h3>
              <p>Sigue os passos para qualificar o cliente e fechar a venda.</p>
              <div className="cm-temps" role="group" aria-label="Temperatura do lead">
                {[["quente", "ph-fire"], ["morno", "ph-sun"], ["frio", "ph-snowflake"]].map(([t, ic]) => (
                  <button key={t} type="button" className={"cm-tchip" + (crm?.temp === t ? " on" : "")} data-t={t} onClick={() => atCrm({ temp: t })}>
                    <i className={"ph " + ic} aria-hidden="true"></i>{t}
                  </button>
                ))}
              </div>
            </div>

            <div className="cm-block">
              <h4><i className="ph ph-flag-checkered" aria-hidden="true"></i>O que fazer agora</h4>
              {crm?.prox ? (
                <div className="cm-prox-atual">
                  <i className="ph ph-flag-fill" aria-hidden="true"></i>
                  <span><b>{crm.prox.dia}</b>{crm.prox.txt}</span>
                  <button type="button" onClick={concluirProx} aria-label="Concluir passo"><i className="ph ph-check" aria-hidden="true"></i></button>
                </div>
              ) : (
                <p className="cm-prox-empty"><i className="ph ph-check-circle" aria-hidden="true"></i>Tudo em dia</p>
              )}
              <div className="cm-add">
                <input type="text" placeholder="Adicionar nova tarefa..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { atCrm({ prox: { dia: "Por marcar", txt: e.target.value.trim() } }); e.target.value = ""; } }} aria-label="Nova tarefa" />
                <button type="button" onClick={(e) => { const inp = e.target.closest(".cm-add").querySelector("input"); if (inp.value.trim()) { atCrm({ prox: { dia: "Por marcar", txt: inp.value.trim() } }); inp.value = ""; } }} aria-label="Criar passo"><i className="ph ph-plus" aria-hidden="true"></i></button>
              </div>
            </div>

            <div className="cm-block">
              <h4><i className="ph ph-check-square-offset" aria-hidden="true"></i>Qualificação do cliente</h4>
              {(crm?.resumo || []).length === 0 && <p className="cm-vazio-nota">Sem notas de qualificação.</p>}
              <ul className="cm-checklist">
                {(crm?.resumo || []).map((r, i) => (
                  <li key={i} className={r.done ? "done" : ""}>
                    <button type="button" onClick={() => { const nx = [...crm.resumo]; nx[i] = { ...r, done: !r.done }; atCrm({ resumo: nx }); }} aria-label={r.done ? "Desmarcar" : "Marcar"}>
                      <i className={"ph " + (r.done ? "ph-check-circle-fill" : "ph-circle")} aria-hidden="true"></i>
                    </button>
                    <span>{r.txt}</span>
                  </li>
                ))}
              </ul>
              <div className="cm-add">
                <input type="text" placeholder="Adicionar nota de qualificação..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { atCrm({ resumo: [...(crm?.resumo || []), { txt: e.target.value.trim(), done: false }] }); e.target.value = ""; } }} aria-label="Nova nota de qualificação" />
                <button type="button" onClick={(e) => { const inp = e.target.closest(".cm-add").querySelector("input"); if (inp.value.trim()) { atCrm({ resumo: [...(crm?.resumo || []), { txt: inp.value.trim(), done: false }] }); inp.value = ""; } }} aria-label="Acrescentar nota"><i className="ph ph-plus" aria-hidden="true"></i></button>
              </div>
            </div>

            <div className="cm-block">
              <h4><i className="ph ph-user-focus" aria-hidden="true"></i>Perfil do cliente</h4>
              <dl className="cm-perfil">
                <div><dt>Procura</dt><dd>{crm?.perfil?.procura || "—"}</dd></div>
                <div><dt>Orçamento</dt><dd>{crm?.perfil?.orcamento || "—"}</dd></div>
              </dl>
              <div className="cm-add">
                <input type="text" placeholder="Procura: comprar · moradia..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { atPerfil({ procura: e.target.value.trim() }); e.target.value = ""; } }} aria-label="Procura do cliente" />
                <button type="button" aria-label="Gravar procura"><i className="ph ph-plus" aria-hidden="true"></i></button>
              </div>
              <div className="cm-add" style={{ marginTop: 8 }}>
                <input type="text" placeholder="Orçamento: Kz 25–30 M..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { atPerfil({ orcamento: e.target.value.trim() }); e.target.value = ""; } }} aria-label="Orçamento do cliente" />
                <button type="button" aria-label="Gravar orçamento"><i className="ph ph-plus" aria-hidden="true"></i></button>
              </div>
              {(crm?.perfil?.bairros || []).length > 0 && (
                <div className="cm-bairros">
                  {crm.perfil.bairros.map((b) => <span key={b} className="cm-bchip"><i className="ph ph-map-pin" aria-hidden="true"></i>{b}</span>)}
                </div>
              )}
              <div className="cm-add" style={{ marginTop: 8 }}>
                <input type="text" placeholder="Bairros de interesse..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { atPerfil({ bairros: [...(crm?.perfil?.bairros || []), e.target.value.trim()] }); e.target.value = ""; } }} aria-label="Bairros de interesse" />
                <button type="button" aria-label="Gravar bairro"><i className="ph ph-plus" aria-hidden="true"></i></button>
              </div>
            </div>

            <div className="cm-block">
              <h4><i className="ph ph-tag" aria-hidden="true"></i>Etiquetas</h4>
              <div className="cm-tags">
                {(crm?.tags || []).map((t) => <span key={t} className="cm-tag">#{t}</span>)}
                {(crm?.tags || []).length === 0 && <span className="cm-vazio-nota">Sem etiquetas ainda.</span>}
              </div>
              <div className="cm-add">
                <input type="text" placeholder="Nova etiqueta..." onKeyDown={(e) => { if (e.key === "Enter" && e.target.value.trim()) { atCrm({ tags: [...(crm?.tags || []), e.target.value.trim().toLowerCase()] }); e.target.value = ""; } }} aria-label="Nova etiqueta" />
                <button type="button" onClick={(e) => { const inp = e.target.closest(".cm-add").querySelector("input"); if (inp.value.trim()) { atCrm({ tags: [...(crm?.tags || []), inp.value.trim().toLowerCase()] }); inp.value = ""; } }} aria-label="Adicionar etiqueta"><i className="ph ph-plus" aria-hidden="true"></i></button>
              </div>
            </div>
          </aside>
          )}
        </div>
      )}
    </>
  );
}

/* ---------- Tab Visitas (mix harmonizado: agenda por dia + cartões com foto) ---------- */
const SEMANAS = { dom: "Domingo", seg: "Segunda-feira", ter: "Terça-feira", qua: "Quarta-feira", qui: "Quinta-feira", sex: "Sexta-feira", "sáb": "Sábado", "sá b": "Sábado" };
const MESES = { jan: "janeiro", fev: "fevereiro", mar: "março", abr: "abril", mai: "maio", jun: "junho", jul: "julho", ago: "agosto", set: "setembro", out: "outubro", nov: "novembro", dez: "dezembro" };

function slotPartes(slot) {
  const p = String(slot || "").split("·").map((x) => x.trim()).filter(Boolean);
  return { diaTexto: p[0] || "", hora: p[1] || "" };
}

function diaExtenso(diaTexto) {
  if (!/\d/.test(diaTexto)) return diaTexto || "Data a combinar";
  const t = diaTexto.toLowerCase().replace(/\./g, "");
  const m = t.match(/^([a-z\u00e1\u00e9\u00ed\u00f3\u00fa\u00e2\u00ea\u00f4\u00e3\u00f5\u00e7]{3}),?\s*(\d{1,2})\s*(?:de?\s*)?([a-z\u00e7]{3})/);
  if (!m) return diaTexto;
  const [, w, num, mes] = m;
  return `${SEMANAS[w] || diaTexto}, ${num} de ${MESES[mes] || ""}`.trim().replace(/\s+de$/, "");
}

function TabVisitas({ user, foco }) {
  const [visitas, setVisitas] = useState(visitasDe(user.email));
  const [filtro, setFiltro] = useState("todas");
  const focoRef = useRef(null);
  const atualiza = () => setVisitas(visitasDe(user.email));
  const eAnunciante = user.tipo === "anunciante";

  useEffect(() => {
    if (foco && focoRef.current) focoRef.current.scrollIntoView({ block: "center" });
  }, [foco]);

  useEffect(() => {
    if (foco) setFiltro("todas");
  }, [foco]);

  const pedirDemo = () => {
    const demo = faker.helpers.arrayElement(listings);
    const slot = faker.helpers.arrayElement(["quinta · 10:00", "sexta · 15:00", "sábado · 10:00"]);
    pedirVisitaStub(demo, slot);
  };

  function pedirVisitaStub(demo, slot) {
    const vis = pedirVisita({
      imovel: { id: demo.id, titulo: demo.title },
      comprador: { email: user.email, nome: user.nome || "Utilizador" },
      anuncianteEmail: ANUNCIANTE_DEMO,
      slot,
    });
    if (vis) {
      addNotificacao(user.email, `Visita pedida para ${slot} — "${demo.title}".`, "▣");
      atualiza();
    }
  }

  const confirmar = (v, e) => {
    e.stopPropagation();
    mudarEstadoVisita(v.id, "confirmada");
    addNotificacao(v.compradorEmail, `Visita confirmada: ${v.imovel?.titulo} (${v.slot}).`, "✓");
    atualiza();
  };

  const cancelar = (v, e) => {
    e.stopPropagation();
    mudarEstadoVisita(v.id, "cancelada");
    atualiza();
  };

  const estadoChip = (estado) =>
    estado === "pedida" ? <span className="dash-estado dest">Aguarda confirmação</span>
    : estado === "confirmada" ? <span className="dash-estado ok">Confirmada</span>
    : <span className="dash-estado">Cancelada</span>;

  const FILTROS = [["todas", "Todas"], ["pedidas", "Pedidas"], ["confirmadas", "Confirmadas"], ["historicas", "Históricas"]];
  const FIT = { todas: null, pedidas: "pedida", confirmadas: "confirmada", historicas: "cancelada" };

  const filtradas = visitas.filter((v) => !FIT[filtro] || v.estado === FIT[filtro]);

  const grupos = [];
  filtradas.forEach((v) => {
    const { diaTexto, hora } = slotPartes(v.slot);
    let g = grupos.find((x) => x.chave === diaTexto);
    if (!g) {
      g = { chave: diaTexto, dia: diaExtenso(diaTexto), itens: [] };
      grupos.push(g);
    }
    g.itens.push({ ...v, hora });
  });

  return (
    <>
      <div className="vag">
        <div className="vag-topo">
          <div>
            <b>Agenda de visitas</b>
            <span>{eAnunciante ? "Recebidas e geridas por ti" : "Pedidas por ti"} · slots propostos pela plataforma</span>
          </div>
          <div className="vag-seg" role="group" aria-label="Filtrar visitas">
            {FILTROS.map(([id, label]) => (
              <button key={id} type="button" className={filtro === id ? "on" : ""} onClick={() => setFiltro(id)} aria-pressed={filtro === id}>
                {label}
              </button>
            ))}
          </div>
          <button className="dash-btn prim vag-cta" type="button" onClick={pedirDemo}>
            <PlusIcon /> Pedir visita (demo)
          </button>
        </div>

        {grupos.length === 0 ? (
          <div className="dash-vazio" style={{ margin: "20px" }}>
            <strong>Sem visitas nesta vista.</strong>
            <span>{eAnunciante ? "Como anunciante, as visitas chegam quando um comprador pede — ou usa o botão demo." : "Abre um imóvel e pede uma visita ou usa o botão demo abaixo."}</span>
            <button className="dash-btn prim" type="button" onClick={pedirDemo}>Pedir visita (demo)</button>
          </div>
        ) : (
          <div className="vag-corpo">
            {grupos.map((g) => {
              const ativas = g.itens.filter((v) => v.estado !== "cancelada").length;
              return (
                <div className="vag-dia" key={g.chave}>
                  <div className="vag-dhead">
                    <b>{g.dia}</b>
                    <span>{g.itens.length} marcação(ões)</span>
                    <i className="vag-lin" aria-hidden="true"></i>
                    <span className="tot">{ativas} ativa(s)</span>
                  </div>
                  <div className="vag-grid">
                    {g.itens.map((v) => {
                      const souAnunciante = (v.anuncianteEmail || "").toLowerCase() === user.email?.toLowerCase();
                      const demo = listings.find((l) => l.id === v.imovel?.id);
                      const foto = demo?.cover_image?.url;
                      return (
                        <article className={`vag-card${v.estado === "pedida" ? " pedida" : ""}${v.id === foco ? " foco" : ""}`} key={v.id} ref={v.id === foco ? focoRef : undefined}>
                          <div className="vag-foto">
                            {foto ? <img src={foto} alt="" loading="lazy" /> : <span className="vag-foto-fb" aria-hidden="true">{(v.imovel?.titulo || "V").slice(0, 1).toUpperCase()}</span>}
                            <span className="vag-hora"><ClockIcon />{v.hora || "a combinar"}</span>
                            {estadoChip(v.estado)}
                          </div>
                          <div className="vag-body">
                            <b>{v.imovel?.titulo}</b>
                            <span>{souAnunciante ? `Pedido por ${v.compradorNome} (comprador)` : `Anunciante: ${v.anuncianteEmail}`}</span>
                            <span>Pedido em {new Date(v.pedidoEm || Date.now()).toLocaleDateString("pt-AO", { day: "2-digit", month: "long" })}</span>
                            <div className="vag-foot">
                              {v.estado === "pedida" && souAnunciante && (
                                <button type="button" className="dash-btn conf mini" onClick={(e) => confirmar(v, e)}>
                                  <CheckIcon /> Confirmar
                                </button>
                              )}
                              {v.estado === "pedida" && (
                                <button type="button" className="dash-btn rec mini" onClick={(e) => cancelar(v, e)}>
                                  <XMarkIcon /> Cancelar
                                </button>
                              )}
                              {v.estado !== "pedida" && (
                                <Link className="dash-btn mini" href={v.imovel ? `/app?imovel=${v.imovel.id}` : "/app"}>Ver imóvel</Link>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Tab Anúncios (F2) ---------- */
function TabAnuncios({ user }) {
  const [meus, setMeus] = useState(readMeusAnuncios(user.email));
  const [resposta, setResposta] = useState("");

  const acao = (id, fn, msg) => {
    fn();
    setMeus(readMeusAnuncios(user.email));
    setResposta(msg);
  };

  return (
    <>
      <div className="dsub linha">
        <p className="dash-sub">{meus.length} anúncio(s). Estatísticas em demo — determinísticas por anúncio.</p>
        <Link className="dash-btn prim" href="/anunciar">Anunciar novo imóvel</Link>
      </div>
      {resposta && <p className="dfine" role="status">{resposta}</p>}
      {meus.length === 0 ? (
        <div className="dash-vazio">
          <strong>Ainda não tens anúncios.</strong>
          <span>Publica o teu primeiro imóvel — leva 2 minutos e fica em revisão pela equipa.</span>
          <Link className="dash-btn prim" href="/anunciar">Anunciar novo imóvel</Link>
        </div>
      ) : (
        <div className="dans-grid">
          {meus.map((a) => {
            const e = estatisticasPorAnuncio(a);
            return (
              <article className="dans-card" key={a.id}>
                <div className="dans-topo">
                  <span className="dans-titulo">{a.titulo}</span>
                  <span className={`dash-estado${a.estado === "Publicado" ? " ok" : ""}`}>{a.estado}</span>
                  {destaqueAtivo(a) && <span className="dash-estado dest">★ Destacado</span>}
                </div>
                <span className="dans-meta">{a.provincia} · {a.bairro} · {a.transacao === "arrendar" ? "arrendamento" : "venda"}{a.quartos ? ` · ${a.quartos} quartos` : ""}{a.area ? ` · ${a.area} m²` : ""}</span>
                <div className="dans-pie">
                  <strong>{fmtKz(a.preco)}</strong>
                  <span className="dans-stats"><b>{e.visitas}</b> visitas · <b>{e.contactos}</b> contactos · <b>{e.favoritos}</b> favoritos <small>pos. {e.posicaoMedia}</small></span>
                </div>
                <div className="dans-acoes">
                  <Link className="dash-mini" href={`/anunciar?editar=${a.id}`}>Editar</Link>
                  <button className="dash-mini" type="button" onClick={() => acao(a.id, () => duplicarAnuncio(a.id, user.email), "Cópia criada — em revisão.")}>Duplicar</button>
                  <button className="dash-mini" type="button" onClick={() => acao(a.id, () => setDestaque(a.id, user.email, !destaqueAtivo(a)), destaqueAtivo(a) ? "Destaque removido." : "Destaque ativo por 30 dias (demo).")}>
                    {destaqueAtivo(a) ? "Retirar destaque" : "★ Destacar"}
                  </button>
                  <button className="dash-mini" type="button" onClick={() => acao(a.id, () => removerAnuncio(a.id, user.email), "Anúncio apagado.")}>Apagar</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

/* ---------- Tab Meus imóveis (comprador) ---------- */
function TabComprador() {
  const [hist] = useState(() => listings.filter((l) => idsVistos().includes(l.id)).slice(0, 3));
  const [recs] = useState(() => faker.helpers.shuffle(listings).slice(0, 3));

  return (
    <>
      <h2 className="dash-h2">Vistos recentemente</h2>
      {hist.length === 0 ? (
        <div className="dash-vazio">
          <strong>Ainda não viste imóveis.</strong>
          <span>Abre imóveis na aplicação — o histórico dos últimos que viste fica aqui.</span>
          <Link className="dash-btn prim" href="/app">Explorar imóveis</Link>
        </div>
      ) : (
        <ListingGrid listings={hist} />
      )}

      <h2 className="dash-h2">
        Recomendações para ti
        <span className="dash-badge">Sugestões da equipa casas.ao</span>
      </h2>
      <ListingGrid listings={recs} />
    </>
  );
}

/* ---------- Tab Plano (F4) ---------- */
function TabPlano({ user }) {
  const [planoId, setPlanoId] = useState(user.plano || "gratuito");
  const [membros, setMembros] = useState(equipaDe(user.email));
  const [nome, setNome] = useState("");
  const [emailM, setEmailM] = useState("");
  const plano = planoPorId(planoId);
  const faturas = faturasDemo(planoId);
  const limite = planoId === "profissional" ? 5 : planoId === "particular" ? 1 : 0;

  const mudar = (id) => {
    definirPlano(user.email, id);
    setPlanoId(id);
    addNotificacao(user.email, `Plano atualizado: ${planoPorId(id).nome}.`, "★");
  };

  const inserir = () => {
    if (!nome.trim() || !emailM.trim()) return;
    if (membros.length >= limite) {
      addNotificacao(user.email, `Limite de ${limite} membro(s) no plano ${plano.nome}.`, "!");
      return;
    }
    addMembro(user.email, nome, emailM, "Corretor");
    setMembros(equipaDe(user.email));
    addNotificacao(user.email, `${nome} entrou na equipa.`, "＋");
    setNome("");
    setEmailM("");
  };

  const relatorio = () => {
    const meus = readMeusAnuncios(user.email);
    const linhas = [
      "casas.ao — Relatório do anunciante (demo)",
      `Conta: ${user.email}`,
      `Data: ${new Date().toLocaleDateString("pt-AO")}`,
      `Plano: ${plano.nome}`,
      "",
      ...meus.map((a) => {
        const e = estatisticasPorAnuncio(a);
        return `${a.titulo} | ${a.estado} | ${e.visitas} visitas | ${e.contactos} contactos | ${e.favoritos} favoritos`;
      }),
    ];
    const blob = new Blob([linhas.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "relatorio-casas-ao.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dplano">
      <div className="dplano-bloco">
        <b>Plano atual</b>
        <span>{plano.nome} — {plano.precoTexto}</span>
        <select className="dfield" value={planoId} onChange={(e) => mudar(e.target.value)} aria-label="Mudar plano">
          {PLANOS.map((p) => (
            <option key={p.id} value={p.id}>{p.nome} ({p.precoTexto})</option>
          ))}
        </select>
        <Link className="dash-btn" href="/planos">Ver detalhes dos planos</Link>
      </div>

      <div className="dplano-bloco">
        <b>Relatório mensal</b>
        <span>Sumário dos teus anúncios — descarrega em .txt (demo do PDF real).</span>
        <button className="dash-btn prim" type="button" onClick={relatorio}>Descarregar relatório</button>
      </div>

      <div className="dplano-bloco">
        <b>Faturação</b>
        {faturas.length === 0 ? (
          <span>Sem faturas no plano gratuito.</span>
        ) : (
          <div className="dfat">
            {faturas.map((f) => (
              <span className="dfat-row" key={f.id}>
                <b>{fmtKz(f.valor)}</b>
                <span>{f.id} · {f.data}</span>
                <span className="dash-estado ok">{f.estado}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="dplano-bloco">
        <b>Equipa</b>
        <span>Membros da conta (demo — até {limite} no plano {plano.nome}).</span>
        {membros.length > 0 && (
          <div className="dequipa">
            {membros.map((m) => (
              <span className="deq-row" key={m.id}>
                <b>{m.nome}</b>
                <span>{m.email} · {m.papel}</span>
                <button className="dash-mini" type="button" onClick={() => { removerMembro(m.id); setMembros(equipaDe(user.email)); }}>Remover</button>
              </span>
            ))}
          </div>
        )}
        <div className="denviar">
          <input className="dfield" type="text" placeholder="Nome" value={nome} maxLength="60" onChange={(e) => setNome(e.target.value)} />
          <input className="dfield" type="email" placeholder="email@agencia.ao" value={emailM} onChange={(e) => setEmailM(e.target.value)} />
          <button className="dbtn" type="button" onClick={inserir}>Adicionar</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tab Conta (variação 03: duas colunas) ---------- */
function TabConta({ user, onUser, irPara }) {
  const router = useRouter();
  const modo = tipoNormalizado(user.tipo);
  const plano = planoPorId(user.plano || "gratuito");
  const meus = readMeusAnuncios(user.email);

  const [nome, setNome] = useState(user.nome || "");
  const [telefone, setTelefone] = useState(user.telefone || "");
  const [whatsapp, setWhatsapp] = useState(user.whatsapp || user.telefone || "");
  const [provincia, setProvincia] = useState(user.provincia || "Luanda");
  const [prefs, setPrefs] = useState(() => ({
    contactos: user.prefContactos !== false,
    whatsapp: user.prefWhatsapp !== false,
    novidades: Boolean(user.prefNovidades),
  }));
  const [nota, setNota] = useState(null);
  const [pwAtual, setPwAtual] = useState("");
  const [pwNova, setPwNova] = useState("");
  const [pwConf, setPwConf] = useState("");
  const [pwMsg, setPwMsg] = useState(null);

  const contactos = meus.reduce((n, a) => n + estatisticasPorAnuncio(a).contactos, 0);
  const stats = modo === "anunciante"
    ? [[meus.length, "anúncios"], [contactos, "contactos"], [visitasDe(user.email).length, "visitas"]]
    : [[idsFavoritos().length, "favoritos"], [readPesquisas().length, "pesquisas"], [threadsDe(user.email).length, "conversas"]];

  const togglePref = (chave) => setPrefs((p) => ({ ...p, [chave]: !p[chave] }));

  const guardar = () => {
    if (!nome.trim()) {
      setNota({ txt: "O nome não pode ficar vazio.", erro: true });
      return;
    }
    const novo = {
      ...user,
      nome: nome.trim(),
      telefone,
      whatsapp,
      provincia,
      prefContactos: prefs.contactos,
      prefWhatsapp: prefs.whatsapp,
      prefNovidades: prefs.novidades,
    };
    saveLocalUser(novo);
    onUser(novo);
    setNota({ txt: "Dados guardados com sucesso.", erro: false });
  };

  const cancelar = () => {
    setNome(user.nome || "");
    setTelefone(user.telefone || "");
    setWhatsapp(user.whatsapp || user.telefone || "");
    setProvincia(user.provincia || "Luanda");
    setPrefs({
      contactos: user.prefContactos !== false,
      whatsapp: user.prefWhatsapp !== false,
      novidades: Boolean(user.prefNovidades),
    });
    setNota(null);
  };

  const repor = () => {
    if (!pwAtual) return setPwMsg({ txt: "Introduz a palavra-passe atual.", erro: true });
    if (pwNova.length < 8) return setPwMsg({ txt: "A nova palavra-passe precisa de pelo menos 8 caracteres.", erro: true });
    if (pwNova !== pwConf) return setPwMsg({ txt: "As palavras-passe não coincidem.", erro: true });
    setPwAtual("");
    setPwNova("");
    setPwConf("");
    setPwMsg({ txt: "Palavra-passe reposta com sucesso.", erro: false });
  };

  const enviarLink = () => {
    setPwMsg({ txt: `Link de reposição enviado para ${user.email}. Válido durante 30 minutos.`, erro: false });
  };

  const eliminar = () => {
    if (!window.confirm("Eliminar a conta e todos os dados locais (anúncios, favoritos, pesquisas, mensagens)?")) return;
    clearLocalUser();
    ["casas-contas", "casas-anuncios", "casas-pesquisas", "casas-msgs", "casas-visitas", "casas-notifs", "casas-equipa", "ca-favs", "ca-vistos"].forEach((k) =>
      window.localStorage.removeItem(k)
    );
    router.push("/");
  };

  const tornarAnunciante = () => {
    const novo = { ...user, tipo: "anunciante" };
    saveLocalUser(novo);
    onUser(novo);
    setNota({ txt: "Com conta anunciante: já podes anunciar e gerir imóveis.", erro: false });
    irPara && irPara("anuncios");
  };

  return (
    <div className="dconta">
      {modo !== "anunciante" && (
        <section className="dconta-promo">
          <div className="dconta-promo-txt">
            <h2><i className="ph ph-storefront" aria-hidden="true"></i>Torna-te anunciante</h2>
            <p>Com a conta anunciante desbloqueia tudo o que serve para vender e arrendar imóveis:</p>
            <ul>
              <li><i className="ph ph-house-line" aria-hidden="true"></i>Anunciar moradias, apartamentos, terrenos e quartos — com fotos, preço e localização</li>
              <li><i className="ph ph-users-three" aria-hidden="true"></i>Assistente de conversas para qualificar os interessados e nunca perder um lead</li>
              <li><i className="ph ph-calendar-check" aria-hidden="true"></i>Organizar visitas e acompanhar o estado de cada negócio (Novo → Fechado)</li>
              <li><i className="ph ph-chart-bar" aria-hidden="true"></i>Estatísticas de contactos por anúncio e planos para dar destaque</li>
            </ul>
          </div>
          <div className="dconta-promo-cta">
            <button className="dash-btn prim" type="button" onClick={tornarAnunciante}>Tornar-me anunciante</button>
            <small>Podes continuar a usar a conta para procurar imóveis como até agora.</small>
          </div>
        </section>
      )}
      <aside className="dconta-perfil">
        <span className="dconta-avatar" aria-hidden="true">{(nome || user.nome || "U").trim()[0].toUpperCase()}</span>
        <strong className="dconta-nome">{nome || user.nome || "Utilizador"}</strong>
        <span className="dconta-email">{user.email}</span>
        <div className="dconta-badges">
          <span className="dash-estado ok">Conta ativa</span>
          <span className="dash-estado">Plano {plano.nome}</span>
        </div>
        <div className="dconta-mini">
          {stats.map(([n, r]) => (
            <div key={r}><b>{n}</b><span>{r}</span></div>
          ))}
        </div>
        <button
          className="dash-btn"
          type="button"
          onClick={() => irPara && irPara(modo === "anunciante" ? "anuncios" : "imoveis")}
        >
          {modo === "anunciante" ? "Ver os meus anúncios" : "Explorar imóveis"}
        </button>
        {modo === "anunciante" ? (
          <button className="dash-btn prim" type="button" onClick={() => irPara && irPara("plano")}>Mudar de plano</button>
        ) : (
          <Link className="dash-btn prim" href="/planos">Ver planos</Link>
        )}
      </aside>

      <div>
        <h1 className="dconta-titulo">Dados da conta</h1>
        <p className="dconta-sub">Mantém os teus dados atualizados para receber melhores contactos.</p>

        <section className="dconta-sec">
          <b>Contacto</b>
          <p>Estes dados só são visíveis para utilizadores com sessão iniciada.</p>
          <div className="dconta-grid">
            <div className="dconta-fld">
              <label htmlFor="cEmail">E-mail</label>
              <input id="cEmail" className="dfield" type="email" value={user.email} readOnly disabled />
              <small>O e-mail de acesso não pode ser alterado.</small>
            </div>
            <div className="dconta-fld">
              <label htmlFor="cTelefone">Telefone</label>
              <input id="cTelefone" className="dfield" type="text" value={telefone} placeholder="+244 9xx xxx xxx" maxLength="24" onChange={(e) => setTelefone(e.target.value)} />
            </div>
            <div className="dconta-fld">
              <label htmlFor="cWhats">WhatsApp</label>
              <input id="cWhats" className="dfield" type="text" value={whatsapp} placeholder="+244 9xx xxx xxx" maxLength="24" onChange={(e) => setWhatsapp(e.target.value)} />
            </div>
            <div className="dconta-fld">
              <label htmlFor="cProv">Província</label>
              <select id="cProv" className="dfield" value={provincia} onChange={(e) => setProvincia(e.target.value)}>
                {["Luanda", "Benguela", "Huíla", "Huambo", "Cabinda", "Namibe"].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="dconta-sec">
          <b>Palavra-passe</b>
          <p>Usa pelo menos 8 caracteres, com números e símbolos. A reposição é simulada neste navegador (demo local).</p>
          <div className="dconta-grid">
            <div className="dconta-fld full">
              <label htmlFor="cPwAtual">Palavra-passe atual</label>
              <input id="cPwAtual" className="dfield" type="password" value={pwAtual} placeholder="Introduz a palavra-passe atual" autoComplete="current-password" onChange={(e) => setPwAtual(e.target.value)} />
            </div>
            <div className="dconta-fld">
              <label htmlFor="cPwNova">Nova palavra-passe</label>
              <input id="cPwNova" className="dfield" type="password" value={pwNova} placeholder="Mínimo 8 caracteres" autoComplete="new-password" onChange={(e) => setPwNova(e.target.value)} />
            </div>
            <div className="dconta-fld">
              <label htmlFor="cPwConf">Confirmar nova palavra-passe</label>
              <input id="cPwConf" className="dfield" type="password" value={pwConf} placeholder="Repete a nova palavra-passe" autoComplete="new-password" onChange={(e) => setPwConf(e.target.value)} />
            </div>
          </div>
          <div className="dconta-row">
            <div className="dconta-rtxt">
              <strong>Não te lembras da atual?</strong>
              <span>Enviamos um link de reposição para {user.email}.</span>
            </div>
            <button className="dash-btn mini" type="button" onClick={enviarLink}>Enviar link por e-mail</button>
            <button className="dash-btn prim mini" type="button" onClick={repor}>Repor palavra-passe</button>
          </div>
          {pwMsg && <p className={`dconta-nota${pwMsg.erro ? " erro" : ""}`} role="status">{pwMsg.txt}</p>}
        </section>

        <section className="dconta-sec">
          <b>Preferências de comunicação</b>
          <div className="dconta-row">
            <div className="dconta-rtxt"><strong>Novos contactos por e-mail</strong><span>recebe um resumo diário</span></div>
            <button type="button" className={`sw ${prefs.contactos ? "" : "off"}`} role="switch" aria-checked={prefs.contactos} aria-label="Novos contactos por e-mail" onClick={() => togglePref("contactos")}>
              <i aria-hidden="true"></i>{prefs.contactos ? "ativo" : "desligado"}
            </button>
          </div>
          <div className="dconta-row">
            <div className="dconta-rtxt"><strong>Alertas por WhatsApp</strong><span>imóveis compatíveis com as tuas pesquisas</span></div>
            <button type="button" className={`sw ${prefs.whatsapp ? "" : "off"}`} role="switch" aria-checked={prefs.whatsapp} aria-label="Alertas por WhatsApp" onClick={() => togglePref("whatsapp")}>
              <i aria-hidden="true"></i>{prefs.whatsapp ? "ativo" : "desligado"}
            </button>
          </div>
          <div className="dconta-row">
            <div className="dconta-rtxt"><strong>Novidades e sugestões</strong><span>dicas da equipa casas.ao</span></div>
            <button type="button" className={`sw ${prefs.novidades ? "" : "off"}`} role="switch" aria-checked={prefs.novidades} aria-label="Novidades e sugestões" onClick={() => togglePref("novidades")}>
              <i aria-hidden="true"></i>{prefs.novidades ? "ativo" : "desligado"}
            </button>
          </div>
        </section>

        <section className="dconta-sec">
          <b>Faturação</b>
          <div className="dconta-row">
            <div className="dconta-rtxt"><strong>Plano {plano.nome}</strong><span>{plano.id === "gratuito" ? "sem custos" : `renovação automática · ${plano.precoTexto}`}</span></div>
            <Link className="dash-btn mini" href="/planos">Gerir</Link>
          </div>
          <div className="dconta-row">
            <div className="dconta-rtxt"><strong>Método de pagamento</strong><span>{plano.id === "gratuito" ? "sem método definido" : "Multicaixa Express (demo)"}</span></div>
            <Link className="dash-btn mini" href="/planos">{plano.id === "gratuito" ? "Escolher plano" : "Alterar"}</Link>
          </div>
        </section>

        {nota && <p className={`dconta-nota${nota.erro ? " erro" : ""}`} role="status">{nota.txt}</p>}

        <div className="dconta-acoes">
          <button className="dash-btn" type="button" onClick={cancelar}>Cancelar</button>
          <button className="dash-btn prim" type="button" onClick={guardar}>Guardar alterações</button>
        </div>

        <section className="dconta-sec" style={{ marginTop: 14 }}>
          <b>Como começar</b>
          <OnboardResumo user={user} />
          <p className="dconta-nota" style={{ margin: 0 }}>Idioma: Português (Angola) · Moeda: Kwanza · Dados guardados apenas neste navegador.</p>
        </section>

        <section className="dconta-sec dconta-danger">
          <b>Zona de perigo</b>
          <p>Remove a conta e todos os dados locais deste navegador. Esta ação não pode ser revertida.</p>
          <button className="dash-btn rec" type="button" onClick={eliminar}>Eliminar conta e dados locais</button>
        </section>
      </div>
    </div>
  );
}

function OnboardResumo({ user }) {
  const anunciante = user.tipo === "anunciante";
  const itens = anunciante
    ? [
        ["Publica o 1.º anúncio", readMeusAnuncios(user.email).length > 0, "/anunciar"],
        ["Responde 1 mensagem", threadsDe(user.email).length > 0, null],
        ["Escolhe um plano", Boolean(user.plano && user.plano !== "gratuito"), "/planos"],
      ]
    : [
        ["Guarda 1 favorito", idsFavoritos().length > 0, "/app"],
        ["Guarda 1 pesquisa", readPesquisas().length > 0, "/app"],
        ["Fala com 1 anunciante", threadsDe(user.email).length > 0, null],
      ];
  return (
    <ul className="donboard">
      {itens.map(([t, ok, href]) => (
        <li key={t} className={ok ? "feito" : ""}>
          {ok ? "✓" : "○"} {t}
          {!ok && href && <Link href={href}>fazer</Link>}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Página ---------- */
const TABS_M = [["hoje", "Hoje"], ["anuncios", "Anúncios"], ["mensagens", "Conversas"], ["visitas", "Visitas"], ["plano", "Plano"], ["conta", "Conta"]];
const TABS_C = [["hoje", "Hoje"], ["vistos", "Vistos"], ["mensagens", "Conversas"], ["visitas", "Visitas"], ["conta", "Conta"]];
const TAB_ICONS = { hoje: "ph-sun-horizon", vistos: "ph-eye", anuncios: "ph-storefront", imoveis: "ph-house", mensagens: "ph-chats", visitas: "ph-calendar-check", plano: "ph-credit-card", conta: "ph-user-gear", alertas: "ph-bell-ringing", favoritos: "ph-heart" };

export default function DashboardPage() {
  const router = useRouter();
  const paramsBusca = useSearchParams();
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("hoje");
  const [foco, setFoco] = useState(null);
  const [tick, setTick] = useState(0);

  const ir = (destino, itemFoco = null) => {
    setFoco(itemFoco);
    setTab(destino);
  };

  useEffect(() => {
    const u = readLocalUser();
    if (!u) {
      router.replace("/entrar");
      return;
    }
    setUser(u);
  }, [router]);

  /* /dashboard?tab=conta — reativo a cliques no avatar/perfil em qualquer ecrã */
  useEffect(() => {
    const t = paramsBusca.get("tab");
    const VALID = new Set(["hoje", "anuncios", "vistos", "mensagens", "visitas", "alertas", "plano", "conta"]);
    if (t && VALID.has(t)) { setFoco(null); setTab(t); }
  }, [paramsBusca]);

  useEffect(() => {
    setTick((t) => t + 1);
  }, [tab]);

  if (!user) return null;
  const modo = tipoNormalizado(user.tipo);
  const naoLidasMsgs = threadsNaoLidasDe(user.email).length;
  const tabs = modo === "anunciante" ? TABS_M : TABS_C;

  return (
    <section className="dash" id="dashboard">
      <nav className="dash-sidenav" aria-label="Secções do painel">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => ir(id)} aria-current={tab === id ? "true" : undefined}>
            <i className={"ph " + (TAB_ICONS[id] || "ph-pulse")} aria-hidden="true"></i>
            <span>{label}</span>
            {id === "mensagens" && naoLidasMsgs > 0 && <span className="dsino-badge">{naoLidasMsgs}</span>}
          </button>
        ))}
      </nav>
      <div className="container dash-main">
        {(tab !== "mensagens" && tab !== "visitas" && tab !== "conta") && (
          <div className="dash-bem">
            <h2>
              Olá, {(user.nome || user.email || "Utilizador").split(/\s+/)[0]}
              <small>{user.email} · plano {planoPorId(user.plano)?.nome || "Gratuito"}</small>
            </h2>
          </div>
        )}

        {tab === "hoje" && <TabHoje user={user} irPara={ir} key={`hj-${tick}`} />}
        {tab === "anuncios" && modo === "anunciante" && <TabAnuncios user={user} key={`ans-${tick}`} />}
        {(tab === "vistos" || tab === "imoveis" || tab === "favoritos") && <TabComprador key={`favs-${tick}`} />}
        {tab === "mensagens" && <TabMensagens user={user} foco={foco} key={`msg-${tick}`} />}
        {tab === "visitas" && <TabVisitas user={user} foco={foco} key={`vis-${tick}`} />}
        {tab === "alertas" && <TabAlertas user={user} key={`alt-${tick}`} />}
        {tab === "plano" && modo === "anunciante" && <TabPlano user={user} key={`pl-${tick}`} />}
        {tab === "conta" && <TabConta user={user} onUser={setUser} irPara={ir} key={`ct-${tick}`} />}
      </div>
    </section>
  );
}

