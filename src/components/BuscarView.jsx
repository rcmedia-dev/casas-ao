/* Tela "Buscar" da nova cara — rail de filtros + cards + mapa (fake) + detalhes.
   Comportamento fiel ao layout de referência; dados de src/data.js. */
"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ImovelCard, { pinPreco, sobre, feats } from "./ImovelCard";
import { FAVORITOS_KEY, idsFavoritos } from "../../src/favoritos";
import { readLocalUser } from "../../src/auth";
import ModalLogin from "./LoginModal";
import { listings } from "../../src/data.js";

function parsePreco(txt) {
  if (!txt) return null;
  const nums = txt.replace(/\s/g, "").match(/[\d.,]+/);
  if (!nums) return null;
  const n = parseFloat(nums[0].replace(/\./g, "").replace(/,/g, "."));
  if (Number.isNaN(n)) return null;
  if (/milh/i.test(txt) || /\bm\b/i.test(txt)) return n * 1e6;
  if (/mil\b/i.test(txt) || /\bk\b/i.test(txt)) return n * 1e3;
  return Math.round(n);
}

const TIPOS = [
  ["", "Todos"],
  ["apartamento", "Apartamento"],
  ["moradia", "Moradia"],
  ["terreno", "Terreno"],
  ["quarto", "Quarto"],
  ["escritorio", "Escritório"],
];

export default function BuscarView() {
  const sp = useSearchParams();
  const q = (sp.get("q") || "").trim();
  const catParam = sp.get("categoria") || "";

  const [mapSel, setMapSel] = useState(null);
  const [detalhes, setDetalhes] = useState(false);
  const [painel, setPainel] = useState(false);
  const [minV, setMinV] = useState("100 mil Kz");
  const [maxV, setMaxV] = useState("150 M Kz");
  const [quartos, setQuartos] = useState("Qualquer");
  const [tipo, setTipo] = useState("");
  const [filtros, setFiltros] = useState(null);
  const [idFavs, setIdFavs] = useState(() => idsFavoritos());
  const [loginAsk, setLoginAsk] = useState(false);

  function toggleFav(id) {
    if (!readLocalUser()) { setLoginAsk(true); return; }
    const atuais = new Set(idsFavoritos());
    if (atuais.has(id)) atuais.delete(id);
    else atuais.add(id);
    const arr = Array.from(atuais);
    window.localStorage.setItem(FAVORITOS_KEY, JSON.stringify(arr));
    setIdFavs(arr);
  }

  const out = useMemo(() => {
    const ql = q.toLowerCase();
    let lista = listings;
    if (catParam) lista = lista.filter((l) => l.category === catParam);
    if (ql) lista = lista.filter((l) => (l.title + " " + l.location.label).toLowerCase().includes(ql));
    if (filtros) {
      if (filtros.min) lista = lista.filter((l) => l.price.amount >= filtros.min);
      if (filtros.max) lista = lista.filter((l) => l.price.amount <= filtros.max);
      if (filtros.quartos !== "Qualquer") {
        const minQ = parseInt(filtros.quartos, 10);
        lista = lista.filter((l) => (l.features?.bedrooms || 0) >= minQ);
      }
      if (filtros.tipo) lista = lista.filter((l) => l.category === filtros.tipo);
    }
    return lista;
  }, [q, catParam, filtros]);

  function abrirMapa(l) {
    setMapSel(l);
    setDetalhes(false);
  }
  function fecharMapa() {
    setMapSel(null);
    setDetalhes(false);
  }
  function aplicar() {
    setFiltros({ min: parsePreco(minV), max: parsePreco(maxV), quartos, tipo });
    setPainel(false);
  }

  return (
    <div className={`apx-cols ${mapSel ? "mapon" : ""}`}>
      <aside className="apx-bfold">
        <button
          type="button"
          id="apxFilterBtn"
          className={`apx-fbtn ${painel ? "on" : ""}`}
          onClick={() => setPainel(!painel)}
          aria-expanded={painel}
          aria-label="Filtros"
        >
          <i className="ph ph-faders" aria-hidden="true"></i>
        </button>
        <div className={`apx-fpanel ${painel ? "on" : ""}`} aria-hidden={!painel}>
          <div className="apx-ftitle">
            Filtros
            <button type="button" onClick={() => setPainel(false)} style={{ background: "none", border: "none", cursor: "pointer", font: "inherit" }} aria-label="Fechar filtros">
              <i className="ph ph-x" aria-hidden="true"></i>
            </button>
          </div>
          <div className="apx-facc">
            <div className="apx-ftitle" style={{ marginBottom: 8 }}>Faixa de preço</div>
            <div className="apx-span2">
              <input type="text" value={minV} onChange={(e) => setMinV(e.target.value)} aria-label="Preço mínimo" />
              <input type="text" value={maxV} onChange={(e) => setMaxV(e.target.value)} aria-label="Preço máximo" />
            </div>
          </div>
          <div className="apx-facc">
            <div className="apx-ftitle">Quartos</div>
            <div className="apx-chips">
              {["Qualquer", "2+", "3+", "4+"].map((c) => (
                <button key={c} type="button" className={`apx-chip ${quartos === c ? "on" : ""}`} onClick={() => setQuartos(c)} aria-pressed={quartos === c}>{c}</button>
              ))}
            </div>
          </div>
          <div className="apx-facc" style={{ borderBottom: "none" }}>
            <div className="apx-ftitle">Tipo de imóvel</div>
            <div className="apx-chips">
              {TIPOS.map(([val, label]) => (
                <button key={label} type="button" className={`apx-chip ${tipo === val ? "on" : ""}`} onClick={() => setTipo(val)} aria-pressed={tipo === val}>{label}</button>
              ))}
            </div>
          </div>
          <button className="apx-btn" type="button" style={{ width: "100%", marginTop: 20, padding: 12 }} onClick={aplicar}>Aplicar Filtros</button>
        </div>
      </aside>

      <section className="apx-cards">
        <div className="apx-ch">
          <div>
            <h1>Imóveis em {q || "Angola"}</h1>
            <p>{out.length} imóveis verificados encontrados</p>
          </div>
        </div>
        {out.length === 0 ? (
          <div className="apx-vazio" style={{ height: "auto", padding: "40px 0" }}>
            <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
            <h2 style={{ marginBottom: 8, fontWeight: 600 }}>Sem resultados</h2>
            <p>Ajusta a busca ou os filtros para ver mais imóveis.</p>
          </div>
        ) : (
          <div className="apx-grid">
            {out.map((l) => (
              <ImovelCard key={l.id} l={l} saved={idFavs.includes(l.id)} onFav={toggleFav} onOpen={abrirMapa} />
            ))}
          </div>
        )}
      </section>

      <aside className="apx-map" aria-hidden={!mapSel}>
        <div className="apx-mview" style={mapSel ? undefined : { display: "none" }}>
          <div className="apx-mctl">
            <button type="button" onClick={fecharMapa} title="Fechar" aria-label="Fechar mapa"><i className="ph ph-x" aria-hidden="true"></i></button>
          </div>
          <div className="apx-pin" style={mapSel ? undefined : { display: "none" }}>{mapSel ? pinPreco(mapSel.price.amount) : ""}</div>
          {mapSel && (
            <div className="apx-fcard">
              <img src={mapSel.cover_image.url} alt={mapSel.cover_image.alt} />
              <div className="apx-finfo">
                <h4>{mapSel.title}</h4>
                <p>{mapSel.location.label}</p>
                <button className="apx-btn" type="button" style={{ width: "100%" }} onClick={() => setDetalhes(true)}>Ver detalhes</button>
              </div>
            </div>
          )}
        </div>

        <div className={`apx-det ${detalhes ? "on" : ""}`} aria-hidden={!detalhes}>
          <div className="apx-dhead">
            <button className="apx-dback" type="button" onClick={() => setDetalhes(false)} aria-label="Voltar"><i className="ph ph-arrow-left" aria-hidden="true"></i></button>
            <h3>Detalhes do Imóvel</h3>
          </div>
          <div className="apx-dbody">
            {mapSel && (
              <>
                <img src={mapSel.cover_image.url} alt={mapSel.cover_image.alt} />
                <div className="apx-dprice">
                  {new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(mapSel.price.amount)} Kz
                </div>
                <h2 style={{ fontWeight: 700, letterSpacing: "-.3px" }}>{mapSel.title}</h2>
                <p style={{ color: "var(--cor-texto-secundario)" }}>{mapSel.location.label}</p>
                <div className="apx-dspec">
                  {feats(mapSel).map(([ic, tx]) => (
                    <div className="apx-dbox" key={tx}><i className={`ph ${ic}`} aria-hidden="true"></i> {tx}</div>
                  ))}
                </div>
                <h4 style={{ marginBottom: 8 }}>Sobre o imóvel</h4>
                <p className="apx-dsobre">{sobre(mapSel)}</p>
                <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12, flexWrap: "wrap" }}>
                  {mapSel.verification?.badge && <span className="verified-chip">Anunciante verificado</span>}
                  {mapSel.sponsored && <span className="apx-badge la" style={{ position: "static" }}>Patrocinado</span>}
                </div>
                <div className="apx-dacoes">
                  <button className="apx-btn" type="button" onClick={() => { if (!readLocalUser()) { setLoginAsk(true); return; } }}>
                    <i className="ph ph-calendar-check" aria-hidden="true"></i> Agendar Visita
                  </button>
                  <button className="apx-bout" type="button"><i className="ph ph-chat-circle" aria-hidden="true"></i> Falar com o anunciante</button>
                </div>
                <Link href={`/app?imovel=${mapSel.id}`} style={{ display: "inline-flex", gap: 6, alignItems: "center", marginTop: 16, fontWeight: 600, color: "var(--azul-vivo)", fontSize: ".85rem" }}>
                  Abrir página completa <i className="ph ph-arrow-right" aria-hidden="true"></i>
                </Link>
              </>
            )}
          </div>
        </div>
      </aside>
      <ModalLogin aberto={loginAsk} fechar={() => setLoginAsk(false)} acao="guardar nos favoritos" />
    </div>
  );
}
