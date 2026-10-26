/* Grelha de anúncios — mesmo card dx uniformizado (usado em /imoveis e no painel). */
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { formatPrice, visibleFeatures } from "../lib/search.js";
import { readLocalUser } from "../auth";
import ModalLogin from "./LoginModal";

const ICONE = { moradia: "ph-house-line", apartamento: "ph-buildings", terreno: "ph-tree", escritorio: "ph-briefcase", quarto: "ph-armchair" };
const HE = ["he-1", "he-2", "he-3", "he-4"];
const MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

function metricLabel(key, value) {
  if (key === "bedrooms") return value === 1 ? "quarto" : "quartos";
  if (key === "bathrooms") return "WC";
  if (key === "area_m2") return "m²";
  return key;
}

export default function ListingGrid({ listings, emptyHref = "/app" }) {
  const router = useRouter();
  const [favs, setFavs] = useState(() => {
    let parsed = new Set();
    try { parsed = new Set(JSON.parse(localStorage.getItem("ca-favs") || "[]")); } catch {}
    return parsed;
  });
  const [mounted, setMounted] = useState(false);
  const [loginAsk, setLoginAsk] = useState(false);

  function toggleFav(id) {
    if (!readLocalUser()) { setLoginAsk(true); return; }
    const next = new Set(favs);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFavs(next);
    try { localStorage.setItem("ca-favs", JSON.stringify(Array.from(next))); } catch {}
    if (typeof window !== "undefined" && window.dataLayer?.push) {
      window.dataLayer.push({ event: "favorite_toggled", id });
    }
  }

  function marcarVisto(id) {
    try {
      const vistas = new Set(JSON.parse(localStorage.getItem("ca-vistos") || "[]"));
      vistas.add(id);
      localStorage.setItem("ca-vistos", JSON.stringify(Array.from(vistas)));
    } catch {}
  }

  if (!listings.length) {
    return (
      <>
        <p className="prop-note">
          Sem resultados. <a href={emptyHref}>Ver todos</a>.
        </p>
        <ModalLogin aberto={loginAsk} fechar={() => setLoginAsk(false)} acao="guardar nos favoritos" />
      </>
    );
  }

  return (
    <div className="prop-grid" id="propGrid">
      {listings.map((l) => {
        const fav = mounted && favs.has(l.id);
        const badge = l.sponsored ? { c: "b-pat", t: "Patrocinado" } : l.verification?.badge ? { c: "b-ver", t: "Verificado" } : { c: "b-nv", t: "Novo" };
        const feats = visibleFeatures(l.features);
        return (
          <div className="dx imdx prop-cell" key={l.id}>
            <article
              className="card"
              tabIndex={0}
              onClick={() => { marcarVisto(l.id); router.push("/app?imovel=" + l.id); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); marcarVisto(l.id); router.push("/app?imovel=" + l.id); } }}
            >
              <div className="cimg">
                <span className={"he " + HE[l.title.length % 4]} aria-hidden="true"></span>
                <Image
                  src={l.cover_image.url}
                  alt={l.cover_image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 340px"
                  loading="lazy"
                />
                <span className={"badge " + badge.c}>{badge.t}</span>
                <button
                  type="button"
                  className={"heart" + (fav ? " on" : "")}
                  data-fav={l.id}
                  aria-pressed={mounted ? fav : undefined}
                  aria-label={fav ? `Remover dos favoritos: ${l.title}` : `Guardar nos favoritos: ${l.title}`}
                  onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleFav(l.id); }}
                >
                  <i className={fav ? "ph-fill ph-heart" : "ph ph-heart"} aria-hidden="true"></i>
                </button>
              </div>
              <div className="cbody">
                <div className="cprice">
                  <b>{formatPrice(l.price.amount, l.price.period)}</b>
                  <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
                </div>
                <h3>{l.title}</h3>
                <p className="z"><i className="ph ph-map-pin" aria-hidden="true"></i>{l.location.label}</p>
                {Object.keys(feats).length > 0 && (
                  <div className="cfeat">
                    {Object.entries(feats).map(([k, v]) => (
                      <span key={k}><i className="ph ph-check-circle" aria-hidden="true"></i> {v} {metricLabel(k, v)}</span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </div>
        );
      })}
      <ModalLogin aberto={loginAsk} fechar={() => setLoginAsk(false)} acao="guardar nos favoritos" />
    </div>
  );
}

/* helper para datas no formato curto (reutilizado em outros componentes) */
export function dataCurta(iso) {
  const p = iso.split("-");
  return p[2] + " " + MESES[+p[1] - 1];
}
