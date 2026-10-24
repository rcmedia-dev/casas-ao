/* Dashboard casas.ao — versão 11 "gestor harmonizado" implementada:
   header branco único (marca, nav com estado ativo, ações e CTA), tab "Hoje" com duas colunas
   (conversas prioritárias à esquerda; visitas, alertas com interruptor e recomendações à direita),
   mais tabs profunda: anúncios (F2), conversas/visitas (F3), plano/equipa (F4) e conta.
   Demo local: localStorage + fakerPT_PT. */
"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
            <Link className="dash-row rec-row clicavel" key={l.id} href={`/imovel/${l.id}`} aria-label={`${l.title} — abrir detalhes do imóvel`}>
              <div className="dash-ischip rec-chip" aria-hidden="true">{l.title.slice(0, 1)}</div>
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
          <Link className="dash-btn prim" href="/imoveis">Ir aos imóveis</Link>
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
                <Link className="dash-btn" href={"/imoveis" + (p.params ? "?" + p.params : "")}>Ver</Link>
                <button className="dash-mini" type="button" onClick={() => { removerPesquisa(p.id); atualiza(); }}>Apagar</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------- Tab Conversas (completa) ---------- */
function TabMensagens({ user, foco }) {
  const [threads, setThreads] = useState(threadsDe(user.email));
  const [aberta, setAberta] = useState(null);
  const [texto, setTexto] = useState("");

  useEffect(() => {
    if (!foco) return;
    const t = threadsDe(user.email).find((x) => x.id === foco);
    if (!t) return;
    marcarLida(t.id, user.email);
    setAberta(foco);
    setThreads(threadsDe(user.email));
  }, [foco, user.email]);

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

  return (
    <>
      <div className="dsub linha">
        <p className="dash-sub">Conversas por imóvel. A 1.ª resposta chega automática (demo); no real, é o anunciante que responde.</p>
        {threads.length > 0 && <button className="dash-mini" type="button" onClick={carregarDemo}>Adicionar exemplo (demo)</button>}
      </div>
      {threads.length === 0 ? (
        <div className="dash-vazio">
          <strong>Sem conversas ainda.</strong>
          <span>Abre um imóvel e envia mensagem — ou carrega um exemplo em demo.</span>
          <button className="dash-btn prim" type="button" onClick={carregarDemo}>Carregar conversas de exemplo</button>
        </div>
      ) : (
        <div className="dtsplit">
          <div className="dt-lista" aria-label="Lista de conversas">
            {threads.map((t) => {
              const nova = threadsNaoLidasDe(user.email).some((x) => x.id === t.id);
              const ultima = t.msgs[t.msgs.length - 1];
              const snip = (ultima?.texto || "").slice(0, 46) + ((ultima?.texto || "").length > 46 ? "…" : "");
              return (
                <button className={`dt-row${aberta === t.id ? " on" : ""}${nova ? " nova" : ""}`} type="button" key={t.id} onClick={() => abrir(t)} aria-current={aberta === t.id ? "true" : undefined}>
                  <span className="dt-topo">
                    <strong>{t.imovel?.titulo}</strong>
                    <time>{new Date(ultima?.ts || Date.now()).toLocaleDateString("pt-AO", { day: "2-digit", month: "short" })}</time>
                  </span>
                  <span className="dt-msg">{outraParte(t)} — {snip}</span>
                </button>
              );
            })}
          </div>

          <div className="dt-chat">
            {tAbrir ? (
              <>
                <div className="dt-chat-topo">
                  <div>
                    <b>{tAbrir.imovel?.titulo}</b>
                    <span>com {outraParte(tAbrir)}</span>
                  </div>
                  <button className="dash-mini" type="button" onClick={() => setAberta(null)}>← Lista</button>
                </div>
                <div className="dmsgs">
                  {tAbrir.msgs.map((m, i) => (
                    <div className={`dmsg ${m.de === papelUser(tAbrir) ? "meu" : ""}`} key={i}>
                      {m.auto ? <small>Resposta automática (demo)</small> : <small>{m.de === "comprador" ? tAbrir.comprador?.nome : tAbrir.anunciante?.nome}</small>}
                      <p>{m.texto}</p>
                      <time>{new Date(m.ts).toLocaleString("pt-AO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time>
                    </div>
                  ))}
                </div>
                <div className="denviar">
                  <input className="dfield" type="text" placeholder="Escreve a resposta…" value={texto} maxLength="600" onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") enviar(); }} />
                  <button className="dash-btn prim" type="button" onClick={enviar}>Enviar</button>
                </div>
              </>
            ) : (
              <div className="dt-chat-vazio">
                <b>Escolhe uma conversa</b>
                <span>Toca numa conversa na lista para leres e responderes.</span>
              </div>
            )}
          </div>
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
                                <Link className="dash-btn mini" href={`/imovel/${v.imovel?.id}`}>Ver imóvel</Link>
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
  const [favs, setFavs] = useState(() => listings.filter((l) => idsFavoritos().includes(l.id)));
  const [hist, setHist] = useState(() => listings.filter((l) => idsVistos().includes(l.id)).slice(0, 3));
  const [recs] = useState(() => faker.helpers.shuffle(listings).slice(0, 3));

  return (
    <>
      <h2 className="dash-h2">Favoritos</h2>
      {favs.length === 0 ? (
        <div className="dash-vazio">
          <strong>Sem favoritos ainda.</strong>
          <span>Toca no coração nos imóveis que gostares — aparecem aqui para não perderes.</span>
          <Link className="dash-btn prim" href="/imoveis">Explorar imóveis</Link>
        </div>
      ) : (
        <ListingGrid listings={favs} />
      )}

      {hist.length > 0 && (
        <>
          <h2 className="dash-h2">Vistos recentemente</h2>
          <ListingGrid listings={hist} />
        </>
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

  return (
    <div className="dconta">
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
        ["Guarda 1 favorito", idsFavoritos().length > 0, "/imoveis"],
        ["Guarda 1 pesquisa", readPesquisas().length > 0, "/imoveis"],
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
const TABS_C = [["hoje", "Hoje"], ["imoveis", "Imóveis"], ["mensagens", "Conversas"], ["visitas", "Visitas"], ["conta", "Conta"]];

export default function DashboardPage() {
  const router = useRouter();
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

  useEffect(() => {
    setTick((t) => t + 1);
  }, [tab]);

  if (!user) return null;
  const modo = tipoNormalizado(user.tipo);
  const naoLidasMsgs = threadsNaoLidasDe(user.email).length;
  const tabs = modo === "anunciante" ? TABS_M : TABS_C;

  return (
    <section className="dash" id="dashboard">
      <header className="dash-top">
        <div className="dash-top-inner">
          <Link href="/" className="dash-logo" aria-label="casas.ao — página inicial">casas<b>.ao</b><span className="dot" aria-hidden="true"></span></Link>
          <nav className="dash-tabs" aria-label="Secções do painel">
            {tabs.map(([id, label]) => (
              <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => ir(id)} aria-current={tab === id ? "true" : undefined}>
                {label}
                {id === "mensagens" && naoLidasMsgs > 0 && <span className="dsino-badge">{naoLidasMsgs}</span>}
              </button>
            ))}
          </nav>
          <div className="dash-topo-acoes">
            <Sino email={user.email} />
            <MenuUser user={user} />
            <Link className="dash-btn prim" href="/anunciar">+ Anunciar</Link>
          </div>
        </div>
      </header>

      <div className="container dash-main">
        <p className="dash-ola">Bem-vindo, {user.nome || "utilizador"} · {user.email} · plano {planoPorId(user.plano)?.nome || "Gratuito"}</p>

        {tab === "hoje" && <TabHoje user={user} irPara={ir} key={`hj-${tick}`} />}
        {tab === "anuncios" && modo === "anunciante" && <TabAnuncios user={user} key={`ans-${tick}`} />}
        {(tab === "imoveis" || tab === "favoritos") && <TabComprador key={`favs-${tick}`} />}
        {tab === "mensagens" && <TabMensagens user={user} foco={foco} key={`msg-${tick}`} />}
        {tab === "visitas" && <TabVisitas user={user} foco={foco} key={`vis-${tick}`} />}
        {tab === "alertas" && <TabAlertas user={user} key={`alt-${tick}`} />}
        {tab === "plano" && modo === "anunciante" && <TabPlano user={user} key={`pl-${tick}`} />}
        {tab === "conta" && <TabConta user={user} onUser={setUser} irPara={ir} key={`ct-${tick}`} />}
      </div>
    </section>
  );
}
