/* Card de imóvel — novo estilo (dx), uniformizado em toda a app.
   Reutilizado por BuscarView e Favoritos. */
"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const fmtKz = (n) => new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(n) + " Kz";
const HE = ["he-1", "he-2", "he-3", "he-4"];
const ICONE = { moradia: "ph-house-line", apartamento: "ph-buildings", terreno: "ph-tree", escritorio: "ph-briefcase", quarto: "ph-armchair" };

export function pinPreco(n) {
  if (n >= 1e6) return Math.round(n / 1e6) + " M Kz";
  return Math.round(n / 1e3) + " mil Kz";
}

const SOBRE = {
  moradia: "Moradia espaçosa com quintal amplo, numa zona tranquila perto de escolas e comércio.",
  apartamento: "Apartamento moderno em condomínio fechado com segurança 24h e boa exposição solar.",
  terreno: "Terreno murado com documentação em ordem, pronto para construção.",
  quarto: "Quarto mobilado com água e luz incluídas, numa repartição partilhada.",
  escritorio: "Escritório em edifício comercial com estacionamento, ideal para pequenas empresas.",
};

export function feats(l) {
  const f = [];
  if (l.features?.bedrooms) f.push(["ph-bed", `${l.features.bedrooms} quartos`]);
  if (l.features?.bathrooms) f.push(["ph-bathtub", `${l.features.bathrooms} WC`]);
  if (l.features?.area_m2) f.push(["ph-arrows-out-simple", `${l.features.area_m2} m²`]);
  if (l.category === "quarto") f.push(["ph-armchair", "Mobilado"]);
  return f;
}

export function sobre(l) {
  return SOBRE[l.category] || "Imóvel verificado pela equipa casas.ao, com dados e documentação transparentes.";
}

export default function ImovelCard({ l, saved, onFav, onOpen }) {
  const router = useRouter();
  const abrirCard = onOpen || ((x) => router.push("/app?imovel=" + x.id));
  const badge = useMemo(() => {
    if (l.sponsored) return { c: "b-pat", t: "Patrocinado" };
    if (l.verification?.badge) return { c: "b-ver", t: "Verificado" };
    return { c: "b-nv", t: "Novo" };
  }, [l]);
  const he = HE[l.title.length % 4];

  return (
    <div className="dx imdx">
      <article
        className="card"
        tabIndex={0}
        onClick={() => abrirCard(l)}
        onKeyDown={(e) => { if (e.key === "Enter" && abrirCard) { e.preventDefault(); abrirCard(l); } }}
      >
        <div className="cimg">
          <span className={"he " + he} aria-hidden="true"></span>
          {l.cover_image?.url
            ? <img src={l.cover_image.url} alt={l.cover_image.alt} loading="lazy" />
            : <i className={"ph " + (ICONE[l.category] || "ph-house-line") + " he-ic"} aria-hidden="true"></i>}
          <span className={"badge " + badge.c}>{badge.t}</span>
          <button
            type="button"
            className={"heart" + (saved ? " on" : "")}
            aria-pressed={saved}
            aria-label={saved ? `Remover dos favoritos: ${l.title}` : `Guardar nos favoritos: ${l.title}`}
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); onFav?.(l.id); }}
          >
            <i className={saved ? "ph-fill ph-heart" : "ph ph-heart"} aria-hidden="true"></i>
          </button>
        </div>
        <div className="cbody">
          <div className="cprice">
            <b>{fmtKz(l.price.amount)}{l.price.period === "month" && <small> /mês</small>}</b>
            <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
          </div>
          <h3>{l.title}</h3>
          <p className="z"><i className="ph ph-map-pin" aria-hidden="true"></i>{l.location.label}</p>
          <div className="cfeat">
            {feats(l).map(([ic, tx]) => (
              <span key={tx}><i className={"ph " + ic} aria-hidden="true"></i> {tx}</span>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}

export { fmtKz };
