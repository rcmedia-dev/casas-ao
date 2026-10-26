import Image from "next/image";
import Link from "next/link";
import { BLOG_POSTS, BLOG_TOP3 } from "../../src/blogData";

export const metadata = {
  title: "Blog — guias imobiliários em Angola | casas.ao",
  description: "Guias práticos de compra e arrendamento em Angola: créditos, documentação, zonas e tendências do mercado imobiliário.",
  alternates: { canonical: "/blog" },
};

const fmtShort = (iso) => {
  const d = new Date(iso + "T12:00:00");
  const m = d.toLocaleDateString("pt-PT", { month: "short" }).replace(".", "");
  return d.getDate() + " " + m.charAt(0).toUpperCase() + m.slice(1);
};

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").toString().trim();
  const cat = (sp?.categoria || "").toString();

  const norm = (s) => s.normalize("NFD").replace(/\p{Diacritic}+/gu, "").toLowerCase();

  const posts = BLOG_POSTS
    .filter((p) => !cat || p.category === cat)
    .filter((p) => !q || norm(p.title + " " + p.excerpt + " " + p.tags.join(" ") + " " + p.author).includes(norm(q)))
    .sort((a, b) => b.date.localeCompare(a.date));

  const destaque = !cat && !q ? posts.find((p) => p.featured) : null;
  const resto = posts.filter((p) => p !== destaque);

  const cats = ["Mercado", "Guias", "Financiamento", "Legal", "Dicas"];
  const catParams = (c) =>
    "/blog?" + [q ? "q=" + encodeURIComponent(q) : "", c ? "categoria=" + encodeURIComponent(c) : ""].filter(Boolean).join("&");
  const maisLidos = BLOG_TOP3.map((id) => BLOG_POSTS.find((p) => p.id === id)).filter(Boolean);

  return (
    <>
      <section className="blhero" id="blog" aria-labelledby="blogTitle">
        <div className="container">
          <h1 id="blogTitle">Ideias e guias sobre o mercado imobiliário em Angola</h1>
          <p>Dados de mercado, checklists práticos e legalidade — tudo em linguagem simples, por quem conhece o terreno.</p>
        </div>
      </section>
      <section className="container blwrap">
        <div className="blmain">
          <div className="blbar">
            <form className="blform" role="search" action="/blog" method="get">
              <label className="sr-only" htmlFor="blogQ">Pesquisar artigos</label>
              <input id="blogQ" type="search" name="q" defaultValue={q} placeholder="Pesquisar por título, tema ou autor…" />
              {cat && <input type="hidden" name="categoria" value={cat} />}
              <button type="submit">Pesquisar</button>
            </form>
            <nav className="blchips" aria-label="Categorias">
              <Link className="blchip" aria-current={cat === "" ? "true" : undefined} href={catParams("")}>Todos</Link>
              {cats.map((c) => (
                <Link className="blchip" key={c} aria-current={cat === c ? "true" : undefined} href={catParams(c)}>{c}</Link>
              ))}
            </nav>
            {(q || cat) && (
              <p className="bconta" aria-live="polite">
                {cat}{cat && q ? " + " : ""}{q ? `"${q}"` : ""} · {posts.length} artigo{posts.length === 1 ? "" : "s"} ·{" "}
                <Link href="/blog">limpar filtros</Link>
              </p>
            )}
          </div>

          {destaque && (
            <Link className="bfeat" href={"/blog/" + destaque.id}>
              <span className="bfeat-img">
                <Image src={destaque.img} alt="" width={640} height={420} />
              </span>
              <span className="bfeat-body">
                <span className="bmeta">
                  <span className={"bchip bchip-" + destaque.category.toLowerCase()}>{destaque.category}</span>
                  <span>{fmtShort(destaque.date)} · {destaque.minutes} min</span>
                  <span>{destaque.author}</span>
                </span>
                <h2 className="bfeat-t">{destaque.title}</h2>
                <span className="bfeat-ex">{destaque.excerpt}</span>
                <span className="bbliga">Ler a análise completa →</span>
              </span>
            </Link>
          )}

          <div className="blgrid">
            {resto.map((p) => (
              <Link className="bpcard" href={"/blog/" + p.id} key={p.id}>
                <span className="bpcard-img">
                  <Image src={p.img} alt="" width={400} height={240} loading="lazy" />
                </span>
                <span className="bpcard-body">
                  <span className="bmeta">
                    <span className={"bchip bchip-" + p.category.toLowerCase()}>{p.category}</span>
                    <span>{fmtShort(p.date)} · {p.minutes} min</span>
                  </span>
                  <span className="bpcard-t">{p.title}</span>
                  <span className="bpcard-ex">{p.excerpt}</span>
                  <span className="bpcard-ler">Ler artigo →</span>
                </span>
              </Link>
            ))}
            {posts.length === 0 && (
              <p className="prop-note" aria-live="polite">Nenhum artigo encontrado — tenta outra pesquisa.</p>
            )}
          </div>
        </div>

        <aside className="blaside">
          <div className="basidesc">
            <h4>Assine e não perca nada</h4>
            <form className="bnewsform" action="/blog" method="get">
              <p>Um email por semana com o essencial: novos dados de preços, guias e alterações legais. Sem spam.</p>
              <label className="sr-only" htmlFor="bnewsEmail">E-mail</label>
              <input id="bnewsEmail" type="email" name="email" placeholder="O teu melhor email" required />
              <button type="submit">Subscrever</button>
              <small>Resumo semanal do mercado.</small>
            </form>
          </div>
          <div className="basidesc">
            <h4>Mais lidos</h4>
            <div className="bltop">
              {maisLidos.map((p) => (
                <Link href={"/blog/" + p.id} key={p.id}>
                  <span className="num">{maisLidos.indexOf(p) + 1}</span>
                  <span>{p.title}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="basidesc">
            <h4>Sobre o blog</h4>
            <p className="bas-prof">O blog do casas.ao reúne a equipa de dados, agentes e jurídico — a escrever uma vez por semana sobre o mercado nacional.</p>
          </div>
        </aside>
      </section>
    </>
  );
}
