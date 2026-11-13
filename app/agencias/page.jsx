"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import "../../src/home-lumina.css";
import { LuminaNavbar, LuminaFooter } from "../../src/components/LuminaChrome.jsx";

const CIDADES = ["Todas", "Luanda", "Benguela", "Huíla", "Cabinda"];

const DEMO_AG = [
  { nome: "Casa Viva Premium", cidade: "Luanda", img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=140&q=70", desc: "Agência especializada em imóveis de luxo e zonas premium de Luanda.", imoveis: 142, cert: true },
  { nome: "Talatona Estates", cidade: "Luanda", img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=140&q=70", desc: "Compra, venda e arrendamento em Talatona e Luanda Sul.", imoveis: 98, cert: true },
  { nome: "Ilha Prime", cidade: "Luanda", img: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=140&q=70", desc: "Especialistas em villas e apartamentos à beira-mar na Ilha.", imoveis: 76, cert: true },
  { nome: "Benguela Living", cidade: "Benguela", img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=140&q=70", desc: "Vida junto ao mar em Benguela, Baía Azul e Lobito.", imoveis: 88, cert: true },
  { nome: "Cabinda Realty", cidade: "Cabinda", img: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=140&q=70", desc: "Imóveis residenciais e comerciais em Cabinda.", imoveis: 63, cert: true },
  { nome: "Lubango Imobiliária", cidade: "Huíla", img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=140&q=70", desc: "Propriedades com quintal e moradias em Lubango e Huíla.", imoveis: 29, cert: true },
];

export default function Agencias() {
  const [cidade, setCidade] = useState("Todas");
  const [agencias, setAgencias] = useState(DEMO_AG);

  useEffect(() => {
    fetch("/api/agencias")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.agencias) && data.agencias.length > 0) {
          const mapped = data.agencias.map((a, i) => ({
            id: a.id,
            nome: a.nome,
            cidade: a.cidade,
            img: DEMO_AG[i % DEMO_AG.length].img,
            desc: a.descricao || `Agência imobiliária com presença em ${a.cidade}.`,
            imoveis: a.total_imoveis || 10,
            cert: Number(a.rating) >= 4.5,
            telefone: a.telefone,
            email: a.email,
          }));
          setAgencias(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const lista = agencias.filter((a) => cidade === "Todas" || a.cidade?.toLowerCase().includes(cidade.toLowerCase()));

  return (
    <div className="l-body">
      <LuminaNavbar />

      {/* HERÓI */}
      <header className="l-ago-hero">
        <div className="l-ago-hero-inner">
          <h1>Agências <span>Parceiras</span></h1>
          <p>Trabalhamos apenas com as agências imobiliárias mais conceituadas de Angola. Todas com contratos revisados e anúncios verificados.</p>
          <div className="l-cidade-chips" role="group" aria-label="Filtrar por cidade">
            {CIDADES.map((c) => (
              <button key={c} type="button" className={`l-chip${cidade === c ? " l-chip-on" : ""}`} onClick={() => setCidade(c)}>{c}</button>
            ))}
          </div>
        </div>
      </header>

      <div className="l-container">
        {/* LISTA */}
        <div className="l-agencies-grid l-ago-grid">
          {lista.map((ag) => (
            /* eslint-disable-next-line @next/next/no-img-element */
            <div className="l-agency-card l-ago-card" key={ag.nome}>
              <div className="l-agency-logo"><img src={ag.img} alt={ag.nome} loading="lazy" /></div>
              <h4>{ag.nome}</h4>
              <p className="l-ago-cidade"><i className="ph ph-map-pin"></i> {ag.cidade}, Angola</p>
              <p className="l-ago-desc">{ag.desc}</p>
              <div className="l-ago-meta">
                <span className={`l-badge${ag.cert ? "" : " l-badge-destaque"}`}>{ag.cert ? "Certificada" : "Em verificação"}</span>
                <span className="l-ago-n"><i className="ph ph-buildings"></i> {ag.imoveis} imóveis</span>
              </div>
              <Link href={`/imoveis?local=${encodeURIComponent(ag.cidade)}`} className="l-btn l-btn-outline" style={{ width: "100%", fontSize: 13 }}>
                Ver Anúncios
              </Link>
            </div>
          ))}
        </div>

        {lista.length === 0 && (
          <div className="l-vazio" style={{ marginBottom: 80 }}>
            <i className="ph ph-empty"></i>
            <h3>Nenhuma agência nesta cidade</h3>
            <p>Estamos a crescer — escolhe uma cidade vizinha ou contacta-nos.</p>
          </div>
        )}

        {/* CTA AGÊNCIAS */}
        <div className="l-ago-cta">
          <div>
            <h2>És agência imobiliária?</h2>
            <p>Junta a tua agência à rede casas.ao: anúncios ilimitados, consultor dedicado e relatórios mensais de desempenho.</p>
          </div>
          <Link href="/anunciar" className="l-btn l-btn-secondary">Quero ser parceiro <i className="ph ph-arrow-right"></i></Link>
        </div>
      </div>

      <LuminaFooter />
    </div>
  );
}
