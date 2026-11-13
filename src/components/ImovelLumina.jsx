/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";

function categoria(c) {
  return c === "escritorio" ? "Escritório" : c.charAt(0).toUpperCase() + c.slice(1);
}

function kz(amount) {
  return `${amount.toLocaleString("de-DE")} Kz`;
}

function itens(im) {
  const f = im.features;
  const t = [];
  if (f.area_m2) t.push({ icone: "ph-ruler", txt: `${f.area_m2} m²` });
  if (f.bedrooms) t.push({ icone: "ph-bed", txt: `${f.bedrooms} Quartos` });
  if (f.bathrooms) t.push({ icone: "ph-toilet", txt: `${f.bathrooms} Banheiros` });
  t.push({ icone: "ph-classic-desktop", txt: categoria(im.category) });
  return t;
}

function selos(im) {
  const s = [];
  if (im.sponsored) s.push({ txt: "Destaque", cls: "l-badge-destaque" });
  if (im.verification?.badge) s.push({ txt: "Verificado", cls: "" });
  if (!s.length) s.push({ txt: "Novo", cls: "" });
  return s;
}

function haDias(i) {
  const dias = [2, 10, 30][i % 3];
  return dias === 1 ? "Há 1 dia" : `Há ${dias} dias`;
}

export default function ImovelLumina({ imovel, i = 0, href }) {
  const p = imovel.price;
  const period = "month";
  const sufixo = p.period === period ? "/mês" : "";

  return (
    <Link href={href ?? `/imovel/${imovel.id}`} className="l-prop-card">
      <div className="l-prop-image">
        <img src={imovel.cover_image.url} alt={imovel.cover_image.alt} loading="lazy" />
        <div className="l-prop-badges">
          {selos(imovel).map((s, j) => (
            <span key={j} className={`l-badge ${s.cls}`}>{s.txt}</span>
          ))}
        </div>
        <div className="l-prop-meta">
          <span><i className="ph ph-calendar-blank"></i> {haDias(i)}</span>
          <span><i className="ph ph-map-pin"></i> {imovel.location.label}</span>
        </div>
      </div>
      <div className="l-prop-body">
        <span className="l-prop-category">{categoria(imovel.category)}</span>
        <h3 className="l-prop-title">{imovel.title}</h3>
        <p className="l-prop-location">{imovel.location.label}</p>

        <div className="l-prop-features-grid">
          {itens(imovel).map((f, j) => (
            <div key={j} className="l-prop-feature"><i className={`ph ${f.icone}`}></i> {f.txt}</div>
          ))}
        </div>

        <div className="l-prop-price-bar">
          <div className="l-price-status">{p.period === period ? "Renda" : "Venda"}</div>
          <div className="l-price-value">{kz(p.amount)}<span>{sufixo}</span></div>
        </div>
      </div>
    </Link>
  );
}
