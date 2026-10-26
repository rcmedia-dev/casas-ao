/* Tela "Descobrir" — Portal clássico: filtros retráteis + resultados + mapa lateral
   com vista de detalhes enriquecida (galeria, agente, comodidades, agendamento,
   semelhantes). Fiel ao HTML de referência "V6 — Detalhes Completos". */
"use client";
import { useEffect, useMemo, useState } from "react";
import MapView from "./MapView";
import { listings } from "../../src/data.js";
import { FAVORITOS_KEY, idsFavoritos } from "../../src/favoritos";
import { readLocalUser } from "../../src/auth";
import ModalLogin from "./LoginModal";

const COORDS = [
  [/talatona/i, [-8.9061, 13.1974]],
  [/cacuaco/i, [-8.7863, 13.3687]],
  [/maianga/i, [-8.825, 13.238]],
  [/ingombot/i, [-8.8137, 13.2307]],
  [/viana|catete|zango/i, [-8.9757, 13.433]],
  [/benguela|ba[ií]a/i, [-12.5763, 13.4055]],
  [/lubango|hu[ií]la/i, [-14.9177, 13.4925]],
];
function coordsFor(z) {
  const achou = COORDS.find(([re]) => re.test(z || ""));
  return achou ? achou[1] : [-8.8368, 13.2343];
}

const fmt = (n) => new Intl.NumberFormat("pt-AO").format(n) + " Kz";

const ICONES = {
  moradia: "ph-house-line",
  apartamento: "ph-buildings",
  terreno: "ph-tree",
  escritorio: "ph-briefcase",
  quarto: "ph-armchair",
};
const HE = ["he-1", "he-2", "he-3", "he-4"];

const LISTA = listings.map((l, i) => ({
  idx: i,
  id: l.id,
  t: l.title,
  z: l.location?.label || "",
  per: l.price?.period === "month" ? "mes" : "venda",
  tipo: l.category,
  q: l.features?.bedrooms || 0,
  wc: l.features?.bathrooms || 0,
  area: l.features?.area_m2 || 0,
  preco: l.price?.amount || 0,
  img: l.cover_image?.url || "",
  alt: l.cover_image?.alt || l.title,
  b: l.sponsored ? "pat" : l.verification?.badge ? "ver" : "nv",
  he: HE[i % 4],
  ic: "ph " + (ICONES[l.category] || "ph-house-line"),
}));

const CATEG = [
  ["moradia", "Moradias", "ph-house"],
  ["apartamento", "Apartamentos", "ph-buildings"],
  ["terreno", "Terrenos", "ph-tree"],
  ["escritorio", "Escritórios", "ph-briefcase"],
  ["quarto", "Quartos", "ph-bed"],
];

function parseKz(v) {
  if (!v) return null;
  const n = parseFloat(v.replace(/\./g, "").replace(",", ".").replace(/[^\d.,]/g, ""));
  if (isNaN(n)) return null;
  if (/milh/i.test(v) || /\bm\b/i.test(v)) return Math.round(n * 1000000);
  return Math.round(n * 1000);
}

const badge = (b) =>
  b === "ver" ? { c: "b-ver", t: "Verificado" } : b === "pat" ? { c: "b-pat", t: "Patrocinado" } : { c: "b-nv", t: "Novo" };

export default function FiltroDxBuscar() {
  const [minimized, setMinimized] = useState(false);
  const [selIdx, setSelIdx] = useState(null);
  const [aberto, setAberto] = useState(false);
  const [vista, setVista] = useState("map");
  const [agenda, setAgenda] = useState(false);
  const [tipo, setTipo] = useState("");
  const [qMin, setQMin] = useState(0);
  const [minTxt, setMinTxt] = useState("");
  const [maxTxt, setMaxTxt] = useState("");
  const [pMin, setPMin] = useState(null);
  const [pMax, setPMax] = useState(null);
  const [ordem, setOrdem] = useState("");
  const [favs, setFavs] = useState([]);
  const [loginAsk, setLoginAsk] = useState(false);

  useEffect(() => { setFavs(idsFavoritos()); }, []);

  function toggleFav(e, idx) {
    e.preventDefault();
    e.stopPropagation();
    if (!readLocalUser()) { setLoginAsk(true); return; }
    const id = LISTA[idx].id;
    const atual = new Set(idsFavoritos());
    if (atual.has(id)) atual.delete(id); else atual.add(id);
    const arr = Array.from(atual);
    try { window.localStorage.setItem(FAVORITOS_KEY, JSON.stringify(arr)); } catch {}
    setFavs(arr);
  }

  const visiveis = useMemo(() => {
    let vis = LISTA.filter((x) => {
      if (tipo && x.tipo !== tipo) return false;
      if (qMin && x.q < qMin) return false;
      if (pMin !== null && x.preco < pMin) return false;
      if (pMax !== null && x.preco > pMax) return false;
      return true;
    });
    if (ordem) vis = [...vis].sort((a, b) => (ordem === "asc" ? 1 : -1) * (a.preco - b.preco));
    return vis;
  }, [tipo, qMin, pMin, pMax, ordem]);

  function limpar() {
    setTipo(""); setQMin(0); setMinTxt(""); setMaxTxt(""); setPMin(null); setPMax(null); setOrdem("");
  }

  const sel = selIdx !== null ? LISTA[selIdx] : null;
  const semelhantes = sel ? LISTA.filter((x) => x.idx !== sel.idx).slice(0, 3) : [];

  function abrir(idx) {
    setSelIdx(idx);
    setAberto(true);
    setVista("map");
    setAgenda(false);
  }

  /* ?imovel=<id> na URL — abrir esse imóvel no mapa com o card de detalhes */
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("imovel");
    if (!id) return;
    const idx = LISTA.findIndex((x) => x.id === id);
    if (idx >= 0) abrir(idx);
  }, []);
  function abrirSemelhante(idx) {
    abrir(idx);
  }
  function fecharMapa() {
    setAberto(false);
    setSelIdx(null);
    setVista("map");
    setAgenda(false);
  }

  return (
    <div className="dx">
      {/* SIDEBAR DE FILTROS */}
      <aside className={"filter-sidebar" + (minimized ? " minimized" : "")}>
        <div className="filter-header">
          <h4>Filtros</h4>
          <button className="toggle-btn" type="button" title="Alternar filtros" onClick={() => setMinimized(!minimized)} aria-expanded={!minimized}>
            <i className="ph ph-caret-left" aria-hidden="true"></i>
          </button>
        </div>

        <div className="filter-content" style={{ overflowY: "auto", flex: 1 }}>
          <form className="bsc" style={{ background: "var(--fundo)", marginBottom: 20 }} onSubmit={(e) => e.preventDefault()} role="search">
            <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
            <input type="search" placeholder="Buscar por cidade..." aria-label="Buscar imóveis" />
          </form>

          <div className="fgrupo">
            <div className="fchips" role="group" aria-label="Tipo de imóvel">
              <button className={"fchip" + (tipo === "" ? " on" : "")} data-tipo="" type="button" onClick={() => { setTipo(""); }}>
                <i className="ph ph-squares-four" aria-hidden="true"></i>Todos
              </button>
              {CATEG.map(([slug, label, ic]) => (
                <button key={slug} className={"fchip" + (tipo === slug ? " on" : "")} data-tipo={slug} type="button" onClick={() => setTipo(slug)}>
                  <i className={"ph " + ic} aria-hidden="true"></i>{label}
                </button>
              ))}
            </div>
          </div>

          <div className="fgrupo">
            <h5>Quartos</h5>
            <div className="fchips" role="group" aria-label="Quartos">
              {["", "2", "3", "4"].map((v) => (
                <button key={v} className={"fchip" + (qMin === (parseInt(v, 10) || 0) ? " on" : "")} data-q={v} type="button" onClick={() => setQMin(parseInt(v, 10) || 0)}>
                  {v === "" ? "Todos" : v + "+"}
                </button>
              ))}
            </div>
          </div>

          <div className="fgrupo">
            <h5>Preço</h5>
            <div className="fpreco">
              <input value={minTxt} onChange={(e) => setMinTxt(e.target.value)} type="text" inputMode="numeric" placeholder="Mín. ex.: 10 mil" aria-label="Preço mínimo"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setPMin(parseKz(minTxt)); setPMax(parseKz(maxTxt)); } }} />
              <input value={maxTxt} onChange={(e) => setMaxTxt(e.target.value)} type="text" inputMode="numeric" placeholder="Máx. ex.: 50 M" aria-label="Preço máximo"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setPMin(parseKz(minTxt)); setPMax(parseKz(maxTxt)); } }} />
            </div>
          </div>

          <div className="fgrupo">
            <select className="ford f-sort" style={{ width: "100%" }} aria-label="Ordenar" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
              <option value="">Ordenar: relevância</option>
              <option value="asc">Preço: mais baixo</option>
              <option value="desc">Preço: mais alto</option>
            </select>
          </div>

          <button className="btnaplicar" type="button" onClick={() => { setPMin(parseKz(minTxt)); setPMax(parseKz(maxTxt)); }}>Aplicar filtros</button>
          <button className="btnlimpar" type="button" onClick={limpar}>Limpar filtros</button>
        </div>

        <div className="min-icons">
          <button type="button" title="Buscar" aria-label="Buscar"><i className="ph ph-magnifying-glass" aria-hidden="true"></i></button>
          <button type="button" className="on" title="Filtros ativos" aria-label="Filtros ativos"><i className="ph ph-faders" aria-hidden="true"></i></button>
          <button type="button" title="Preço" aria-label="Preço"><i className="ph ph-currency-dollar" aria-hidden="true"></i></button>
          <button type="button" title="Quartos" aria-label="Quartos"><i className="ph ph-bed" aria-hidden="true"></i></button>
          <button type="button" title="Tipo" aria-label="Tipo"><i className="ph ph-house" aria-hidden="true"></i></button>
        </div>
      </aside>

      {/* ÁREA DE RESULTADOS */}
      <section className="results-area">
        <div className="sech">
          <div>
            <h2>Imóveis em Angola</h2>
            <p className="f-conta">{visiveis.length} {visiveis.length === 1 ? "imóvel" : "imóveis"} encontrados</p>
          </div>
          <div className="fchips">
            {["", "2", "3", "4"].map((v) => (
              <button key={v} className={"fchip" + (qMin === (parseInt(v, 10) || 0) ? " on" : "")} data-q={v} type="button" onClick={() => setQMin(parseInt(v, 10) || 0)}>
                {v === "" ? "Todos" : v + "+"}
              </button>
            ))}
          </div>
        </div>

        <div className="f-grid igrid">
          {visiveis.length === 0 ? (
            <div className="vempty">
              <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
              <b>Sem resultados</b>
              <span>Nenhum imóvel corresponde a esta combinação de filtros.</span>
            </div>
          ) : (
            visiveis.map((x) => {
              const bd = badge(x.b);
              return (
                <article key={x.id} className={"card" + (aberto && selIdx === x.idx ? " active" : "")} data-index={x.idx} data-tipo={x.tipo} data-preco={x.preco} tabIndex={0} onClick={() => abrir(x.idx)}>
                  <div className="cimg">
                    <span className={"he " + x.he} aria-hidden="true"></span>
                    {x.img ? <img src={x.img} alt={x.alt} loading="lazy" /> : <i className={"ph " + x.ic + " he-ic"} aria-hidden="true"></i>}
                    <span className={"badge " + bd.c}>{bd.t}</span>
                    <button
                      className={"heart" + (favs.includes(x.id) ? " on" : "")}
                      type="button"
                      aria-label="Guardar nos favoritos"
                      aria-pressed={favs.includes(x.id)}
                      onClick={(e) => toggleFav(e, x.idx)}
                    >
                      <i className={favs.includes(x.id) ? "ph-fill ph-heart" : "ph ph-heart"} aria-hidden="true"></i>
                    </button>
                  </div>
                  <div className="cbody">
                    <div className="cprice">
                      <b>{fmt(x.preco)}{x.per === "mes" && <small> /mês</small>}</b>
                      <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
                    </div>
                    <h3>{x.t}</h3>
                    <p className="z"><i className="ph ph-map-pin" aria-hidden="true"></i>{x.z}</p>
                    <div className="cfeat">
                      {x.q >= 1 && <span><i className="ph ph-bed" aria-hidden="true"></i> {x.q} quartos</span>}
                      {x.wc >= 1 && <span><i className="ph ph-bathtub" aria-hidden="true"></i> {x.wc} WC</span>}
                      {x.area > 0 && <span><i className="ph ph-arrows-out-simple" aria-hidden="true"></i> {x.area} m²</span>}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* MAPA LATERAL */}
      <aside className={"map-panel" + (aberto ? " open" : "")}>
        <div className="map-views">
          {/* VIEW 1: MAPA */}
          <div className={"map-view" + (vista === "detalhes" ? " hidden" : "")}>
            <div className="map-visual map-live">
              <MapView
                lat={sel ? coordsFor(sel.z)[0] : -8.8368}
                lng={sel ? coordsFor(sel.z)[1] : 13.2343}
                label={sel ? sel.z : "Luanda"}
                style={{ height: "100%" }}
              />
              <button className="map-close-btn" type="button" title="Fechar mapa" aria-label="Fechar mapa" onClick={fecharMapa}>
                <i className="ph ph-x" aria-hidden="true"></i>
              </button>
              <div className="map-pin">{sel ? fmt(sel.preco).replace(" Kz", "") + " Kz" : "Kz —"}</div>

              <div className="map-card">
                <div className={"map-card-img " + (sel ? sel.he : "he-1")}>
                  {sel?.img ? <img src={sel.img} alt={sel.alt} /> : <i className={"ph " + (sel ? sel.ic : "ph-house-line")} aria-hidden="true"></i>}
                </div>
                <div className="map-card-info">
                  <h4>{sel ? sel.t : "Título do Imóvel"}</h4>
                  <p>{sel ? sel.z : "Endereço do Imóvel"}</p>
                  <b>{sel ? fmt(sel.preco) : "Preço"}</b>
                  <button className="btn-map-details" type="button" onClick={() => setVista("detalhes")}>
                    <i className="ph ph-list" aria-hidden="true"></i>Ver detalhes
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* VIEW 2: DETALHES */}
          <div className={"details-view" + (vista === "detalhes" ? " active" : "")}>
            <div className="details-header">
              <button className="back-btn" type="button" title="Voltar ao mapa" aria-label="Voltar ao mapa" onClick={() => setVista("map")}>
                <i className="ph ph-arrow-left" aria-hidden="true"></i>
              </button>
              <h3>Detalhes do Imóvel</h3>
            </div>

            <div className="details-body">
              {sel && (
                <>
                  <div className="gallery">
                    <div className={"gallery-main " + sel.he}>
                      {sel.img ? <img src={sel.img} alt={sel.alt} /> : <i className={"ph " + sel.ic} aria-hidden="true"></i>}
                    </div>
                    <div className="gallery-thumb he-2"><i className="ph ph-cooking-pot" aria-hidden="true"></i></div>
                    <div className="gallery-thumb he-3"><i className="ph ph-bed" aria-hidden="true"></i></div>
                  </div>

                  <div className="price-tag">{fmt(sel.preco)}{sel.per === "mes" ? " /mês" : ""}</div>
                  <div className="details-title">{sel.t}</div>
                  <div className="details-address">
                    <i className="ph ph-map-pin" aria-hidden="true"></i> <span>{sel.z}</span>
                  </div>

                  <div className="stats-grid">
                    <div className="stat-box"><i className="ph ph-bed" aria-hidden="true"></i><b>{sel.q}</b><span>Quartos</span></div>
                    <div className="stat-box"><i className="ph ph-bathtub" aria-hidden="true"></i><b>{sel.wc}</b><span>Banheiros</span></div>
                    <div className="stat-box"><i className="ph ph-arrows-out-simple" aria-hidden="true"></i><b>{sel.area}</b><span>m²</span></div>
                    <div className="stat-box"><i className="ph ph-car" aria-hidden="true"></i><b>2</b><span>Vagas</span></div>
                  </div>

                  <div className="agent-card">
                    <div className="agent-info">
                      <div className="agent-avatar">AC</div>
                      <div className="agent-details">
                        <h4>Ana Carvalho</h4>
                        <p><i className="ph-fill ph-star" aria-hidden="true"></i> 4.9 (120 avaliações)</p>
                      </div>
                    </div>
                    <div className="agent-actions">
                      <button className="btn-icon btn-call" type="button" title="Ligar" aria-label="Ligar"><i className="ph ph-phone" aria-hidden="true"></i></button>
                      <button className="btn-icon btn-whatsapp" type="button" title="WhatsApp" aria-label="WhatsApp"><i className="ph ph-whatsapp-logo" aria-hidden="true"></i></button>
                    </div>
                  </div>

                  <h4 className="section-title">Sobre o imóvel</h4>
                  <p className="description-text">
                    Excelente oportunidade! Este imóvel destaca-se pela sua arquitetura moderna, excelente exposição solar e acabamentos de alta qualidade. Localizado numa zona tranquila e de fácil acesso, oferece proximidade a escolas, supermercados e principais vias. Ideal para famílias que procuram conforto e sofisticação.
                  </p>

                  <h4 className="section-title">Comodidades</h4>
                  <div className="amenities-grid">
                    <div className="amenity-item"><i className="ph ph-wifi-high" aria-hidden="true"></i> Internet Fibra</div>
                    <div className="amenity-item"><i className="ph ph-swimming-pool" aria-hidden="true"></i> Piscina</div>
                    <div className="amenity-item"><i className="ph ph-shield-check" aria-hidden="true"></i> Segurança 24h</div>
                    <div className="amenity-item"><i className="ph ph-plant" aria-hidden="true"></i> Jardim</div>
                    <div className="amenity-item"><i className="ph ph-elevator" aria-hidden="true"></i> Elevador</div>
                    <div className="amenity-item"><i className="ph ph-snowflake" aria-hidden="true"></i> Ar Condicionado</div>
                  </div>

                  <h4 className="section-title">Localização</h4>
                  <div className="location-map">
                    <MapView lat={coordsFor(sel.z)[0]} lng={coordsFor(sel.z)[1]} label={sel.z} style={{ height: "100%" }} />
                    <div className="map-pin"><i className="ph-fill ph-house-line" aria-hidden="true"></i></div>
                  </div>

                  <div className="schedule-box">
                    <h4 className="section-title" style={{ marginBottom: 0 }}>Agendar Visita</h4>
                    <button
                      className="btn-schedule"
                      type="button"
                      style={agenda ? { background: "var(--fundo)", color: "var(--txt)", border: "1px solid var(--bord)" } : undefined}
                      onClick={() => {
                        if (!readLocalUser()) { setLoginAsk(true); return; }
                        setAgenda(!agenda);
                      }}
                    >
                      {agenda ? <><i className="ph ph-x" aria-hidden="true"></i> Cancelar</> : <><i className="ph ph-calendar-plus" aria-hidden="true"></i> Escolher data e hora</>}
                    </button>
                    <div className={"schedule-form" + (agenda ? " active" : "")}>
                      <div className="input-row">
                        <input type="date" className="input-field" aria-label="Data" />
                        <input type="time" className="input-field" aria-label="Hora" />
                      </div>
                      <input type="text" className="input-field" placeholder="O seu nome completo" aria-label="Nome" />
                      <input type="tel" className="input-field" placeholder="O seu telefone (WhatsApp)" aria-label="Telefone" />
                      <button className="btn-schedule" type="button" onClick={() => { if (!readLocalUser()) { setLoginAsk(true); return; } }}>Confirmar Agendamento</button>
                    </div>
                  </div>

                  <h4 className="section-title" style={{ marginTop: 12 }}>Imóveis Semelhantes</h4>
                  <div className="similar-grid">
                    {semelhantes.map((s) => (
                      <div className="similar-card" key={s.id} role="button" tabIndex={0} onClick={() => abrirSemelhante(s.idx)}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") abrirSemelhante(s.idx); }}>
                        <div className={"sc-img " + s.he}><i className={"ph " + s.ic} aria-hidden="true"></i></div>
                        <div className="sc-body">
                          <div className="sc-price">{fmt(s.preco)}</div>
                          <div className="sc-title">{s.t}</div>
                          <div className="sc-addr"><i className="ph ph-map-pin" aria-hidden="true"></i> {s.z}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </aside>
      <ModalLogin aberto={loginAsk} fechar={() => setLoginAsk(false)} acao="guardar nos favoritos" />
    </div>
  );
}
