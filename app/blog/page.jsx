import { BLOG_POSTS, BLOG_TOP3 } from "../../src/blogData";

export const metadata = {
  title: "Blog — guias imobiliários em Angola | casas.ao",
  description: "Guias práticos de compra e arrendamento em Angola: créditos, documentação, zonas e tendências do mercado imobiliário.",
  alternates: { canonical: "/blog" },
};

const fmtMonth = (iso) => {
  const s = new Date(iso + "T12:00:00").toLocaleDateString("pt-PT", { month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const fmtShort = (iso) => {
  const d = new Date(iso + "T12:00:00");
  const m = d.toLocaleDateString("pt-PT", { month: "short" }).replace(".", "");
  return d.getDate() + " " + m.charAt(0).toUpperCase() + m.slice(1);
};
const fmtLong = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || "").toString().trim();
  const cat = (sp?.categoria || "").toString();

  const norm = (s) => s.normalize("NFD").replace(/\p{Diacritic}+/gu, "").toLowerCase();

  const posts = BLOG_POSTS
    .filter((p) => !cat || p.category === cat)
    .filter((p) => !q || norm(p.title + " " + p.excerpt + " " + p.tags.join(" ")).includes(norm(q)))
    .sort((a, b) => b.date.localeCompare(a.date));

  const groups = [];
  for (const p of posts) {
    const m = p.date.slice(0, 7);
    const g = groups.find((g) => g.month === m);
    if (g) g.posts.push(p);
    else groups.push({ month: m, posts: [p] });
  }

  const cats = Array.from(new Set(BLOG_POSTS.map((p) => p.category)));
  const catCount = (c) => BLOG_POSTS.filter((p) => p.category === c).length;
  const maisLidos = BLOG_TOP3.map((id) => BLOG_POSTS.find((p) => p.id === id)).filter(Boolean);
  const tags = BLOG_POSTS.flatMap((p) => p.tags);

  const filterParams = (c) =>
    "/blog?" + [q ? "q=" + encodeURIComponent(q) : "", c ? "categoria=" + encodeURIComponent(c) : ""].filter(Boolean).join("&");

  return (
    <section className="properties" id="blog" aria-labelledby="blogTitle">
      <div className="container">
        <div className="section-head">
          <h1 id="blogTitle">Blog</h1>

          <p>Guias e novidades sobre o mercado imobiliário em Angola</p>
        </div>
        <div className="bloglay">

          <div>
            <form className="bssearch" role="search" action="/blog" method="get">
              <label className="sr-only" htmlFor="blogQ">Pesquisar artigos</label>
              <input id="blogQ" type="search" name="q" defaultValue={q} placeholder="Procurar no blog… ex.: caução, Viana, escritura" />
              {cat && <input type="hidden" name="categoria" value={cat} />}
              <button type="submit">Pesquisar</button>
            </form>
              {(q || cat) && (
              <p className="prop-note" aria-live="polite">
                {cat ? cat : null}{cat && q ? " + " : null}{q ? `"${q}"` : null} · {posts.length} artigo{posts.length === 1 ? "" : "s"} ·{" "}
                <a href="/blog">limpar filtros</a>
              </p>
            )}

            <div className="btl">
              {groups.map((g) => (
                <div className="btl-group" key={g.month}>
                  <h4>{fmtMonth(g.posts[0].date)} <span>({g.posts.length} {g.posts.length === 1 ? "artigo" : "artigos"})</span></h4>
                  {g.posts.map((p) => (
                    <article className="btl-row" key={p.id}>
                      <a href={"/blog/" + p.id}><img src={p.img} alt="" width="200" height="120" loading="lazy" /></a>
                      <div>
                        <div className="meta">
                          <a className={"bchip bchip-" + p.category.toLowerCase()} href={filterParams(p.category)}>{p.category}</a>
                          <span>{fmtShort(p.date)} · {p.minutes} min</span>
                        </div>
                        <h3><a href={"/blog/" + p.id}>{p.title}</a></h3>
                        <p className="bex">{p.excerpt}</p>
                        <div className="bmore-row"><span className="bauthor">{p.author}</span><a className="bmore" href={"/blog/" + p.id}>Ler artigo <b>→</b></a></div>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
              {posts.length === 0 && (
                <p className="prop-note" aria-live="polite">Nenhum artigo encontrado — tenta outra pesquisa.</p>
              )}
            </div>
          </div>

          <aside className="bside">
            <div className="bside-card">
              <h4>Newsletter</h4>
              <form className="bnewsform" action="/blog" method="get">
                <label className="sr-only" htmlFor="bnewsEmail">E-mail</label>
                <input id="bnewsEmail" type="email" name="email" placeholder="o-teu@email.ao" required />
                <button className="btn-primary" type="submit">Subscrever</button>
                <small>Resumo mensal do mercado. Sem spam.</small>
              </form>
            </div>
            <div className="bside-card">
              <h4>Categorias</h4>
              <div className="bcatstack">
                {cats.map((c) => (
                  <a className="bcatrow" key={c} href={filterParams(c)}>
                    <span className={"bchip bchip-" + (cat === c ? c.toLowerCase() : c.toLowerCase())} style={cat === c ? { outline: "2px solid var(--azul-principal)" } : undefined}>{c}</span>
                    <small>{catCount(c)} {catCount(c) === 1 ? "artigo" : "artigos"}</small>
                  </a>
                ))}
              </div>
            </div>
            <div className="bside-card">
              <h4>Mais lidos</h4>
              {maisLidos.map((p) => (
                <div className="bpop" key={p.id}>
                  <a href={"/blog/" + p.id}><img src={p.img} alt="" width="64" height="64" loading="lazy" /></a>
                  <div>
                    <b><a href={"/blog/" + p.id}>{p.title}</a></b>
                    <small>{fmtShort(p.date)} · {p.minutes} min de leitura</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="bside-card">
              <h4>Tags</h4>
              <div className="btags">
                {Array.from(new Set(tags)).map((t) => (
                  <a key={t} href={"/blog?q=" + encodeURIComponent(t)}>{t}</a>
                ))}
              </div>
            </div>
          </aside>

        </div>
      </div>
    </section>
  );
}
