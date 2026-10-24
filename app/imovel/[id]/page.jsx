import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listings } from "../../../src/data.js";
import { formatPrice, visibleFeatures, shouldShowBadge } from "../../../src/lib/search.js";
import { Badge } from "../../../src/components/ui/badge";
import { Button } from "../../../src/components/ui/button";
import ListingGrid from "../../../src/components/ListingGrid";
import { MapPinIcon, PhoneIcon } from "../../../src/components/icons";
import MapLoader from "../../../src/components/MapLoader";
import AcoesComprador from "../../../src/components/AcoesComprador";

/* Coordenadas por localização (OSM) */
const COORDS = {
  talatona: { lat: -8.91, lng: 13.165 },
  benguela: { lat: -12.58, lng: 13.4 },
  viana: { lat: -9.01, lng: 13.38 },
  huila: { lat: -14.918, lng: 13.5 },
  luanda: { lat: -8.815, lng: 13.233 },
};

function metricLabel(key, value) {
  if (key === "bedrooms") return value === 1 ? "quarto" : "quartos";
  if (key === "bathrooms") return "WC";
  if (key === "area_m2") return "m²";
  return key;
}

const CAT_LABEL = { moradia: "moradia", apartamento: "apartamento", terreno: "terreno", escritorio: "escritório", quarto: "quarto" };

/* Galeria de demonstração — fotos extra além da capa (números reais derivados do array) */
const GALLERY = {
  lst_talatona1: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=70&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=70&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=70&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=70&auto=format&fit=crop",
  ],
  lst_benguela1: [
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&q=70&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=70&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=70&auto=format&fit=crop",
  ],
};

const VIZINHANCA = {
  talatona: {
    chips: ["Talatona Sul · <b>condomínio fechado</b>", "Vias asfaltadas", "Zona exclusiva"],
    rows: [
      ["Belas Business Park", "4 min de carro"],
      ["Belas Shopping", "6 min de carro"],
      ["Colégio Português de Luanda", "8 min de carro"],
      ["Aeroporto 4 de Fevereiro", "22 min de carro"],
    ],
  },
  benguela: {
    chips: ["Baía azul", "Frente mar", "Zona calma"],
    rows: [
      ["Marginal de Benguela", "4 min a pé"],
      ["Centro de Benguela", "9 min de carro"],
      ["Praia Morena", "12 min de carro"],
      ["Aeroporto de Benguela", "15 min de carro"],
    ],
  },
  viana: {
    chips: ["Boa Fé", "Lote murado", "Acesso asfaltado"],
    rows: [
      ["Estrada Nacional 110", "2 min de carro"],
      ["Viana centro", "9 min de carro"],
      ["Mercado do Cazenga", "12 min de carro"],
      ["Luanda centro", "38 min de carro"],
    ],
  },
  huila: {
    chips: ["Lubango", "Clima ameno", "Bairros consolidados"],
    rows: [
      ["Centro do Lubango", "8 min de carro"],
      ["Av. dos Combatentes", "5 min de carro"],
      ["Fenda da Tundavala", "18 min de carro"],
      ["Aeroporto Mukankala", "14 min de carro"],
    ],
  },
  luanda: {
    chips: ["Luanda", "Zona urbana", "Transportes próximos"],
    rows: [
      ["Kinaxixi", "8 min de carro"],
      ["Miramar", "12 min de carro"],
      ["Baixa de Luanda", "18 min de carro"],
      ["Ilha de Luanda", "20 min de carro"],
    ],
  },
};
const VIZ_DEFAULT = VIZINHANCA.luanda;

function describe(l) {
  const cat = CAT_LABEL[l.category] || l.category;
  const a = l.features.area_m2 ? `, com ${l.features.area_m2} m²` : "";
  const b = l.features.bedrooms ? ` e ${l.features.bedrooms} ${l.features.bedrooms === 1 ? "quarto" : "quartos"}` : "";
  const act = l.price.period === "month" ? "Arrendamento de" : "Vende-se";
  const ver = shouldShowBadge(l.verification)
    ? "O anunciante tem contacto verificado pelo casas.ao."
    : "A equipa casas.ao está a validar os dados do anunciante.";
  return `${act} ${cat} em ${l.location.label}${a}${b}. ${ver} Liga ou marca visita e recebe resposta pelo casas.ao.`;
}

export function generateMetadata({ params }) {
  const l = listings.find((x) => x.id === params?.id);
  return {
    title: l ? `${l.title} — casas.ao` : "Imóvel não encontrado — casas.ao",
    description: l ? `${formatPrice(l.price.amount, l.price.period)} · ${l.location.label}` : undefined,
    alternates: { canonical: l ? `/imovel/${l.id}` : "/imovel" },
  };
}

export default async function ImovelPage({ params }) {
  const { id } = await params;
  const l = listings.find((x) => x.id === id);
  if (!l) notFound();

  const isRent = l.price.period === "month";
  const feats = visibleFeatures(l.features);
  const hasBadge = shouldShowBadge(l.verification);
  const gallery = GALLERY[l.id] || [];
  const priceM2 = l.features.area_m2 ? Math.round(l.price.amount / l.features.area_m2) : null;

  const viz = VIZINHANCA[l.location.id] || VIZ_DEFAULT;
  const coords = COORDS[l.location.id] || COORDS.luanda;
  const agent = hasBadge
    ? { name: "Barra Imobiliária", sub: "Agência verificada · resposta ~2 h", ini: "BI", stars: "★★★★★ 4.8" }
    : { name: "Anunciante particular", sub: "Resposta em até 24 h", ini: "C.ao", stars: null };

  const rows = isRent
    ? [
        ["Caução", formatPrice(l.price.amount, "total")],
        ["Contrato mínimo", "12 meses"],
        ["Referência", l.id.toUpperCase()],
      ]
    : [
        ...(priceM2 ? [["Preço por m²", `${priceM2.toLocaleString("pt-AO")} Kz/m²`]] : []),
        ["Referência", l.id.toUpperCase()],
      ];

  const fiche = [
    ["Tipo de anúncio", isRent ? "Arrendamento" : "Venda"],
    ["Tipologia", l.features.bedrooms ? `T${l.features.bedrooms}` : CAT_LABEL[l.category]],
    ["Área bruta", l.features.area_m2 ? `${l.features.area_m2} m²` : "—"],
    ["Localização", l.location.label],
    ["Patrocinado", l.sponsored ? "Sim" : "Não"],
    ["Verificação", hasBadge ? "Contacto verificado" : "Em validação"],
  ];

  const pool = listings.filter((o) => o.id !== l.id);
  const chosen = new Set();
  const tiers = [
    pool.filter((o) => o.price.period === l.price.period && o.category === l.category),
    pool.filter((o) => o.price.period === l.price.period && o.location.id === l.location.id),
    pool.filter((o) => o.price.period === l.price.period),
    pool.filter((o) => o.category === l.category),
    pool,
  ];
  for (const tier of tiers) {
    for (const o of tier) {
      if (chosen.size >= 3) break;
      chosen.add(o);
    }
    if (chosen.size >= 3) break;
  }
  const similares = Array.from(chosen);

  return (
    <article>
      <div className="dbard">
        <Link className="back" href="/imoveis">← Voltar aos resultados</Link>
        <span className="dpill sp">{l.id.toUpperCase()}</span>
      </div>

      <div className={"dgal" + (gallery.length ? "" : " dsingle")}>
        <div className="ph main">
          <Image src={l.cover_image.url} alt={l.cover_image.alt} fill sizes="(max-width: 860px) 100vw, 70vw" priority className="prop-img-el" style={{ objectFit: "cover" }} />
        </div>
        {gallery[0] && (
          <div className="ph">
            <Image src={gallery[0]} alt="" fill sizes="(max-width: 860px) 30vw, 30vw" className="prop-img-el" style={{ objectFit: "cover" }} />
          </div>
        )}
        {gallery[1] && (
          <div className="ph">
            <Image src={gallery[1]} alt="" fill sizes="(max-width: 860px) 30vw, 30vw" className="prop-img-el" style={{ objectFit: "cover" }} />
            {gallery.length > 2 && (
              <span className="dmore">
                <span>
                  <b>+ {gallery.length - 2}</b>
                  <small>fotos restantes</small>
                </span>
              </span>
            )}
          </div>
        )}
        <span className={"dpill " + (isRent ? "rent" : "sale")} style={{ position: "absolute", top: 12, left: 12, zIndex: 2 }}>
          {isRent ? "Arrendamento" : "Venda"}
        </span>
        {l.sponsored && (
          <span className="dpill sp" style={{ position: "absolute", bottom: 12, left: 12, zIndex: 2 }}>Patrocinado</span>
        )}
      </div>

      <div className="dcols">
        <div className="dmain">
          <h1 id="imovelTitle" style={{ fontSize: "1.7rem", fontWeight: 800, letterSpacing: "-.5px", margin: 0 }}>{l.title}</h1>
          <p className="prop-loc" style={{ margin: "6px 0 0" }}>
            <MapPinIcon style={{ width: 18, height: 18, verticalAlign: "text-bottom", color: "var(--laranja-destaque)" }} /> {l.location.label}
          </p>
          <p style={{ color: "var(--cor-texto-secundario)", fontSize: ".78rem", fontWeight: 300, margin: "10px 0 0", display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span>Ref. {l.id.toUpperCase()}</span>·<span>{CAT_LABEL[l.category]}</span>
            {hasBadge && <span>· Contacto verificado</span>}
          </p>

          <div className="dspecs">
            {Object.entries(feats).map(([k, v]) => (
              <div className="dspec" key={k}>
                <b>{v}</b>
                <span>{metricLabel(k, v)}</span>
              </div>
            ))}
            {priceM2 && (
              <div className="dspec">
                <b>{priceM2.toLocaleString("pt-AO")}</b>
                <span>Kz/m²</span>
              </div>
            )}
          </div>

          <h2 className="dh2">Sobre o imóvel</h2>
          <p className="ddesc">{describe(l)}</p>

          <h2 className="dh2">Ficha técnica</h2>
          <table className="dft">
            <tbody>
              {fiche.map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="dh2">Vizinhança</h2>
          <div className="dchips">
            {viz.chips.map((c) => (
              <span className="dchip" key={c} dangerouslySetInnerHTML={{ __html: c }} />
            ))}
          </div>
          <div className="dhood">
            {viz.rows.map(([p, t]) => (
              <div className="r" key={p}>
                <span>{p}</span>
                <small>{t}</small>
              </div>
            ))}
          </div>
        </div>

        <aside className="dside">
          <div className="dpbox">
            <p className="dprice">
              {formatPrice(l.price.amount, isRent ? "month" : "total")}
              {isRent && <span style={{ fontSize: ".8rem", fontWeight: 400, color: "var(--cor-texto-secundario)" }}>/mês</span>}
            </p>
            <p className="dper">{isRent ? "Arrendamento · mensal" : "Total · venda"}</p>
            {rows.map(([k, v]) => (
              <div className="drow" key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
            <div className="dagent">
              <span className="davatar">{agent.ini}</span>
              <div>
                <b>{agent.name}</b>
                <small>{agent.sub}</small>
                {agent.stars && <span className="stars">{agent.stars}</span>}
              </div>
            </div>
            <Button asChild variant="outline" style={{ marginTop: 8, width: "100%" }}>
              <a href="tel:+244900000000">
                <PhoneIcon style={{ width: 18, height: 18, verticalAlign: "text-bottom" }} /> +244 900 000 000
              </a>
            </Button>
            <AcoesComprador imovel={l} />
          </div>
        </aside>
      </div>

      <MapLoader lat={coords.lat} lng={coords.lng} label={l.location.label} />

      <div className="dsim">
        <h2 className="dh2">Imóveis semelhantes</h2>
        <p className="prop-note">{similares.length} anúncio(s) na mesma faixa.</p>
        <ListingGrid listings={similares} />
      </div>
    </article>
  );
}
