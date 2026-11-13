"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PropertyCard from "../src/components/PropertyCard";
import { nota, truncatechars, truncatewords, intcommaDecimal } from "../src/lib/texto";

const PRECOS = {
  comprar: ["Sem limite", "Kz 50.000.000", "Kz 100.000.000", "Kz 300.000.000", "Kz 1.000.000.000"],
  arrendar: ["Sem limite", "Kz 350.000", "Kz 750.000", "Kz 2.400.000", "Kz 5.000.000"],
};

export default function HomePage() {
  const router = useRouter();
  const [tab, setTab] = useState("comprar");
  const [local, setLocal] = useState("");
  const [tipologia, setTipologia] = useState("");
  const [preco, setPreco] = useState("");

  const [featured, setFeatured] = useState([]);
  const [agents, setAgents] = useState([]);
  const [agencies, setAgencies] = useState([]);

  useEffect(() => {
    fetch("/api/imoveis?destaque=true&limit=3")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.imoveis?.length) setFeatured(data.imoveis);
      })
      .catch(() => {});

    fetch("/api/agentes")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.agentes?.length) setAgents(data.agentes.slice(0, 4));
      })
      .catch(() => {});

    fetch("/api/agencias")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.agencias?.length) setAgencies(data.agencias.slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const mudarTab = (novo) => {
    setTab(novo);
    setPreco("");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (tab) params.set("tipo", tab);
    if (local) params.set("local", local);
    if (tipologia) params.set("tipologia", tipologia);
    const precoMax = preco.replace(/[^0-9]/g, "");
    if (precoMax) params.set("precoMax", precoMax);
    router.push(`/imoveis?${params.toString()}`);
  };

  const sampleProp = featured[0];
  const precos = PRECOS[tab];

  return (
    <div className="home">
      {/* HERO */}
      <section className="h-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="h-hero-bg"
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2200&q=80"
          alt="Moradia moderna ao anoitecer"
          fetchPriority="high"
        />
        <div className="max-w-page mx-auto px-6">
          <h1 className="h-title">
            Encontre o imóvel<br />que chama por si<span className="dot">.</span>
          </h1>
          <p className="h-sub">
            Milhares de imóveis para comprar e arrendar em Angola. Simples, rápido e sem complicações.
          </p>

          <div className="h-search-card">
            <div className="h-search-top">
              <div className="h-tabs" role="tablist" aria-label="Tipo de transação">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "comprar"}
                  className="h-tab"
                  onClick={() => mudarTab("comprar")}
                >
                  Comprar
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "arrendar"}
                  className="h-tab"
                  onClick={() => mudarTab("arrendar")}
                >
                  Arrendar
                </button>
              </div>
            </div>

            <form className="h-form" onSubmit={handleSearch}>
              <div className="h-field">
                <label htmlFor="home-local">Localização</label>
                <div className="h-control">
                  <input
                    id="home-local"
                    type="text"
                    value={local}
                    onChange={(e) => setLocal(e.target.value)}
                    placeholder="Luanda, Benguela, Talatona..."
                    autoComplete="off"
                  />
                  <i className="ph ph-map-pin"></i>
                </div>
              </div>

              <div className="h-field">
                <label htmlFor="home-tipologia">Tipologia</label>
                <div className="h-control">
                  <select
                    id="home-tipologia"
                    value={tipologia}
                    onChange={(e) => setTipologia(e.target.value)}
                  >
                    <option value="">Todas</option>
                    <option>T0</option>
                    <option>T1</option>
                    <option>T2</option>
                    <option>T3</option>
                    <option>T4+</option>
                  </select>
                  <i className="ph ph-caret-down"></i>
                </div>
              </div>

              <div className="h-field">
                <label htmlFor="home-preco">{tab === "arrendar" ? "Renda máxima" : "Preço máximo"}</label>
                <div className="h-control">
                  <select id="home-preco" value={preco} onChange={(e) => setPreco(e.target.value)}>
                    {precos.map((p) => (
                      <option key={p} value={p === "Sem limite" ? "" : p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <i className="ph ph-caret-down"></i>
                </div>
              </div>

              <button className="h-submit" type="submit">
                <i className="ph ph-magnifying-glass"></i> Pesquisar
              </button>
            </form>
          </div>

          <div className="h-trust">
            <span><i className="ph ph-seal-check"></i> Anúncios verificados</span>
            <span className="sep" aria-hidden="true"></span>
            <span><i className="ph ph-buildings"></i> Imobiliárias parceiras</span>
            <span className="sep" aria-hidden="true"></span>
            <span><i className="ph ph-map-pin"></i> Apoio local em Angola</span>
          </div>
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="h-section" id="destaques">
        <div className="max-w-page mx-auto px-6">
          <div className="h-head">
            <span className="h-eyebrow">Destaques</span>
            <h2>Imóveis em destaque</h2>
            <p>Uma seleção dos melhores imóveis disponíveis esta semana.</p>
          </div>

          <div className="h-cards">
            {featured.map((p) => (
              <PropertyCard key={p.id || p.numeric_id} p={p} />
            ))}
          </div>

          <div className="h-more">
            <Link href="/imoveis" className="btn btn-ghost h-btn-lg">
              Ver todos os imóveis <i className="ph ph-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* AGENTES */}
      <section className="h-section h-section-white" id="agentes">
        <div className="max-w-page mx-auto px-6">
          <div className="h-head">
            <span className="h-eyebrow">Agentes</span>
            <h2>Conheça os nossos agentes</h2>
            <p>Consultores experientes prontos a ajudá-lo em cada etapa.</p>
          </div>

          <div className="h-agents">
            {agents.map((a) => (
              <Link key={a.id} href={`/agente/${a.id}`} className="h-agent">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.foto} alt={a.nome} loading="lazy" />
                <div className="h-agent-body">
                  <h3>{a.nome}</h3>
                  <div className="role">{a.role}</div>
                  <div className="meta">
                    <i className="ph ph-buildings"></i> {a.anos_experiencia} anos · {a.vendas || 0} vendas
                  </div>
                </div>
                <span className="go" aria-hidden="true"><i className="ph ph-arrow-up-right"></i></span>
              </Link>
            ))}
          </div>

          <div className="h-more">
            <Link href="/agentes" className="text-link">
              Ver todos os agentes <i className="ph ph-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* IMOBILIÁRIAS */}
      <section className="h-section" id="imobiliarias">
        <div className="max-w-page mx-auto px-6">
          <div className="h-head">
            <span className="h-eyebrow">Imobiliárias</span>
            <h2>Parceiros de confiança</h2>
            <p>Imobiliárias verificadas que publicam os seus imóveis na Casas.ao.</p>
          </div>

          <div className="h-agencies">
            {agencies.map((a) => (
              <article key={a.id} className="h-agency">
                <div className="h-agency-top">
                  <span className="h-agency-logo">{a.nome?.[0]}</span>
                  <div>
                    <h3>{a.nome}</h3>
                    <div className="city"><i className="ph ph-map-pin"></i> {a.cidade}</div>
                  </div>
                </div>
                <p>{truncatewords(a.descricao, 18)}</p>
                <div className="h-agency-stats">
                  <span className="count">
                    <i className="ph ph-buildings"></i> <strong>{a.total_imoveis}</strong> imóveis
                  </span>
                  <span className="h-rating">
                    <i className="ph-fill ph-star"></i> {nota(a.rating)} <small>({a.reviews})</small>
                  </span>
                </div>
                <div className="h-agency-actions">
                  <Link href="/contacto" className="btn btn-ghost">
                    <i className="ph ph-envelope-simple"></i> Contactar
                  </Link>
                  <Link href="/imoveis" className="btn btn-primary">
                    Ver imóveis <i className="ph ph-arrow-right"></i>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="h-more">
            <Link href="/imobiliarias" className="text-link">
              Ver todas as imobiliárias <i className="ph ph-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="h-section" id="como-funciona">
        <div className="max-w-page mx-auto px-6">
          <div className="h-panel h-how">
            <div className="h-how-copy">
              <span className="h-eyebrow">Como funciona</span>
              <h2>Anunciar é simples</h2>

              <div className="h-steps">
                <div className="h-step">
                  <span className="h-step-num">01</span>
                  <div>
                    <h3>Crie o anúncio</h3>
                    <p>Preencha os dados do imóvel, características e adicione fotografias.</p>
                  </div>
                </div>
                <div className="h-step">
                  <span className="h-step-num">02</span>
                  <div>
                    <h3>Verificamos</h3>
                    <p>A nossa equipa valida as informações em menos de 24h.</p>
                  </div>
                </div>
                <div className="h-step">
                  <span className="h-step-num">03</span>
                  <div>
                    <h3>Receba contactos</h3>
                    <p>O imóvel fica visível e começa a receber interessados.</p>
                  </div>
                </div>
              </div>

              <Link href="/anunciar" className="btn btn-primary">
                Anunciar imóvel gratuitamente <i className="ph ph-arrow-right"></i>
              </Link>
            </div>

            <div className="h-how-visual">
              {sampleProp && (
                <div className="h-how-card">
                  <PropertyCard p={sampleProp} />
                </div>
              )}
              <p className="caption">O seu imóvel pode ser este</p>
            </div>
          </div>
        </div>
      </section>
      {/* CTA */}
      <section className="h-section" id="cta">
        <div className="max-w-page mx-auto px-6">
          <div className="h-panel h-cta">
            <div className="h-cta-copy">
              <span className="h-eyebrow">Anunciar</span>
              <h2>Tem um imóvel para vender ou arrendar?</h2>
              <p>Anuncie gratuitamente e alcance milhares de pessoas. Em três passos, o seu imóvel está online.</p>

              <div className="h-cta-actions">
                <Link href="/anunciar" className="btn btn-accent">
                  Começar agora <i className="ph ph-arrow-right"></i>
                </Link>
                <div className="h-cta-checks">
                  <span><i className="ph-fill ph-check-circle"></i> Grátis</span>
                  <span><i className="ph-fill ph-check-circle"></i> 5 min</span>
                  <span><i className="ph-fill ph-check-circle"></i> Sem fidelidade</span>
                </div>
              </div>
            </div>

            <div className="h-cta-visual">
              {sampleProp && (
                <div className="h-preview">
                  <div className="h-preview-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sampleProp.img || sampleProp.foto_capa} alt={sampleProp.titulo} loading="lazy" />
                    <span className="h-preview-tag">O seu anúncio</span>
                  </div>
                  <div className="h-preview-body">
                    <div className="kind">
                      {sampleProp.tipologia} · {sampleProp.local?.split("·").pop()?.trim()}
                    </div>
                    <h3>{truncatechars(sampleProp.titulo, 32)}</h3>
                    <div className="addr">
                      <i className="ph ph-map-pin"></i> {sampleProp.local}
                    </div>
                    <div className="mini-feats">
                      <span><i className="ph ph-bed"></i> {sampleProp.quartos} quartos</span>
                      <span><i className="ph ph-ruler"></i> {sampleProp.area} m²</span>
                    </div>
                    <div className="h-preview-foot">
                      <strong>
                        Kz {intcommaDecimal(sampleProp.preco)}
                        {sampleProp.tipo === "arrendar" && <small>/mês</small>}
                      </strong>
                      <span className="publish">Publicar</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
