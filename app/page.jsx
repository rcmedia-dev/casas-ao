import HeroSearch from "../src/components/HeroSearch";
import ListingGrid from "../src/components/ListingGrid";
import AnunciarLink from "../src/components/AnunciarLink";
import { Button } from "../src/components/ui/button";
import { listings, categories } from "../src/data.js";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="heroTitle">
        <div className="container">
          <div className="hero-content">
            <h1 id="heroTitle">
              Encontra a casa certa,
              <br />
              sem <em>perder tempo</em>.
            </h1>
            <p className="lead">
              Milhares de imóveis para comprar e arrendar em Luanda, Benguela, Huíla e todo o país.
              Fala direto com o anunciante.
            </p>
            <HeroSearch />
          </div>
          <div className="hero-stats">
            <div><strong>+2 400</strong><span>imóveis ativos</span></div>
            <div><strong>+850</strong><span>anunciantes</span></div>
            <div><strong>18</strong><span>províncias cobertas</span></div>
          </div>
        </div>
      </section>

      <section className="categories" id="categorias" aria-labelledby="catTitle">
        <div className="container">
          <div className="section-head">
            <h2 id="catTitle">Explora por categoria</h2>
            <p>Encontra exatamente o que procuras em poucos cliques</p>
          </div>
          <div className="cat-mosaic">
            {categories.map((c) => (
              <a
                key={c.slug}
                className={`cat-tile ${c.wide === 3 ? "cat-w3" : "cat-w2"}`}
                href={`/imoveis?categoria=${c.slug}`}
                style={{ backgroundImage: `url(${c.img})` }}
              >
                <span className="cat-shaft"></span>
                <span className="cat-cap">
                  <b>{c.label}</b>
                  <span>{c.count} disponíveis</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="properties" id="destaques" aria-labelledby="propTitle">
        <div className="container">
          <div className="prop-head">
            <div className="section-head">
              <h2 id="propTitle">Imóveis em destaque</h2>
              <p>Selecionados pela nossa equipa</p>
            </div>
            <Button asChild variant="ghost" className="btn-ghost">
              <a href="/imoveis">Ver todos →</a>
            </Button>
          </div>
          <p className="prop-note" aria-live="polite">
            {listings.length} imóveis em destaque.
          </p>
          <ListingGrid listings={listings} />
        </div>
      </section>

      <section className="section-dark" id="vantagens" aria-labelledby="trustTitle">
        <div className="container">
          <div className="section-head">
            <h2 id="trustTitle">Porquê a casas.ao?</h2>
            <p>Segurança e transparência em cada etapa da tua busca</p>
          </div>
          <div className="dgrid">
            <div className="dcol">
              <span className="num" aria-hidden="true">01</span>
              <h3>Anúncios verificados</h3>
              <p>Confirmamos a identidade do anunciante e revemos fotos e dados antes de publicar.</p>
            </div>
            <div className="dcol">
              <span className="num" aria-hidden="true">02</span>
              <h3>Contacto direto e seguro</h3>
              <p>Fala com o anunciante sem expor os teus dados pessoais.</p>
            </div>
            <div className="dcol">
              <span className="num" aria-hidden="true">03</span>
              <h3>Agenda visitas online</h3>
              <p>Escolhe o melhor horário e recebe confirmação automática.</p>
            </div>
            <div className="dcol">
              <span className="num" aria-hidden="true">04</span>
              <h3>Dados transparentes</h3>
              <p>Preço em kwanzas, áreas e documentação visíveis antes do contacto.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pro-cta" id="pro" aria-labelledby="proTitle">
        <div className="container">
          <div className="pro-inner">
            <div className="pro-text">
              <h2 id="proTitle">És agência ou anunciante profissional?</h2>
              <p>Publica os teus imóveis, gere contactos e agenda visitas num painel completo. Planos desde 49 000 Kz/mês.</p>
            </div>
            <div className="pro-actions">
              <Button asChild variant="white">
                <AnunciarLink>Criar conta profissional</AnunciarLink>
              </Button>
              <Button asChild variant="outline-hero">
                <a href="/planos">Ver planos</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
