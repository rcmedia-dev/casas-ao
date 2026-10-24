/* Detalhe do artigo — variação "02 · Com sidebar": artigo + mais lidos, categorias e newsletter em aside sticky */
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS, BLOG_TOP3, BLOG_POST_BODY } from "../../../src/blogData";

const fmtLong = (iso) =>
  new Date(iso + "T12:00:00").toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });

const fmtShort = (iso) => {
  const d = new Date(iso + "T12:00:00");
  const m = d.toLocaleDateString("pt-PT", { month: "short" }).replace(".", "");
  return d.getDate() + " " + m.charAt(0).toUpperCase() + m.slice(1);
};

const initials = (name) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }) {
  const p = BLOG_POSTS.find((x) => x.id === params?.id);
  return {
    title: p ? `${p.title} — blog | casas.ao` : "Artigo não encontrado — casas.ao",
    description: p ? p.excerpt : undefined,
    alternates: { canonical: p ? `/blog/${p.id}` : "/blog" },
  };
}

export default async function BlogPostPage({ params }) {
  const { id } = await params;
  const p = BLOG_POSTS.find((x) => x.id === id);
  if (!p) notFound();

  const body = BLOG_POST_BODY[p.id] || { paragraphs: [p.excerpt], quote: null };

  const cats = Array.from(new Set(BLOG_POSTS.map((x) => x.category)));
  const catCount = (c) => BLOG_POSTS.filter((x) => x.category === c).length;
  const maisLidos = BLOG_TOP3.map((pid) => BLOG_POSTS.find((x) => x.id === pid)).filter(Boolean);
  const tags = BLOG_POSTS.flatMap((x) => x.tags);

  const pool = BLOG_POSTS.filter((x) => x.id !== p.id);
  const relPool = [...pool.filter((x) => x.category === p.category), ...pool];
  const relacionados = Array.from(new Map(relPool.map((x) => [x.id, x])).values()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <section className="properties" id="artigo" aria-labelledby="postTitle">
      <div className="container">
        <div className="bpbar">
          <Link className="bpback" href="/blog">← Voltar ao blog</Link>
        </div>

        <nav className="bpcrumb" style={{ marginTop: 18 }} aria-label="Localização">
          <Link href="/blog">Blog</Link>
          <span>›</span>
          <Link href={"/blog?categoria=" + encodeURIComponent(p.category)}>{p.category}</Link>
          <span>›</span>
          <span style={{ color: "var(--cor-texto)" }}>{p.title}</span>
        </nav>

        <div className="bloglay" style={{ marginTop: 22 }}>

          <div className="bpcol">
            <article className="bpost">
              <span className={"bchip bchip-" + p.category.toLowerCase()}>{p.category}</span>
              <h1 id="postTitle">{p.title}</h1>

              <div className="bplead">
                <span className="bavatar" aria-hidden="true">{initials(p.author)}</span>
                <small><b style={{ fontWeight: 600, color: "var(--cor-texto)" }}>{p.author}</b> · {fmtLong(p.date)} · {p.minutes} min de leitura</small>
              </div>

              <Image
                className="bphero"
                src={p.img}
                alt={p.excerpt}
                width={1200}
                height={525}
                sizes="(max-width: 760px) 100vw, 760px"
                priority
              />

              <div className="bpbody">
                {body.paragraphs.slice(0, 1).map((t, i) => <p key={i}>{t}</p>)}
                {body.quote && <p className="bpquote">{body.quote}</p>}
                {body.paragraphs.slice(1).map((t, i) => <p key={i}>{t}</p>)}
              </div>

              <div className="bpauthor">
                <span className="bavatar" aria-hidden="true">{initials(p.author)}</span>
                <div>
                  <b>{p.author}</b>
                  <small>Escreve sobre {p.category.toLowerCase()} no blog do casas.ao · {p.minutes} min de leitura</small>
                </div>
              </div>

              <div style={{ marginTop: 22 }}>
                <h4 style={{ margin: "0 0 10px", fontSize: ".8rem" }}>Tags</h4>
                <div className="btags">
                  {p.tags.map((t) => (
                    <Link key={t} href={"/blog?q=" + encodeURIComponent(t)}>{t}</Link>
                  ))}
                </div>
              </div>
            </article>

            <div style={{ marginTop: 40 }} className="bpcol">
              <h2 style={{ fontSize: "1.05rem", fontWeight: 700, margin: "0 0 4px" }}>Artigos relacionados</h2>
              <div className="bprel">
                {relacionados.map((r) => (
                  <Link key={r.id} href={"/blog/" + r.id}>
                    <span className={"bchip bchip-" + r.category.toLowerCase()}>{r.category}</span>
                    <b>{r.title}</b>
                    <small>{fmtShort(r.date)} · {r.minutes} min</small>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <aside className="bside bside-sticky">
            <div className="bside-card">
              <h4>Newsletter</h4>
              <form className="bnewsform" action="/blog" method="get">
                <label className="sr-only" htmlFor="bpnewsEmail">E-mail</label>
                <input id="bpnewsEmail" type="email" name="email" placeholder="o-teu@email.ao" required />
                <button className="btn-primary" type="submit">Subscrever</button>
                <small>Resumo mensal do mercado. Sem spam.</small>
              </form>
            </div>
            <div className="bside-card">
              <h4>Categorias</h4>
              <div className="bcatstack">
                {cats.map((c) => (
                  <Link className="bcatrow" key={c} href={"/blog?categoria=" + encodeURIComponent(c)}>
                    <span className={"bchip bchip-" + c.toLowerCase()}>{c}</span>
                    <small>{catCount(c)} {catCount(c) === 1 ? "artigo" : "artigos"}</small>
                  </Link>
                ))}
              </div>
            </div>
            <div className="bside-card">
              <h4>Mais lidos</h4>
              {maisLidos.map((m) => (
                <div className="bpop" key={m.id}>
                  <Link href={"/blog/" + m.id}><Image src={m.img} alt="" width="64" height="64" loading="lazy" /></Link>
                  <div>
                    <b><Link href={"/blog/" + m.id}>{m.title}</Link></b>
                    <small>{fmtShort(m.date)} · {m.minutes} min de leitura</small>
                  </div>
                </div>
              ))}
            </div>
            <div className="bside-card">
              <h4>Tags</h4>
              <div className="btags">
                {Array.from(new Set(tags)).map((t) => (
                  <Link key={t} href={"/blog?q=" + encodeURIComponent(t)}>{t}</Link>
                ))}
              </div>
            </div>
          </aside>

        </div>
      </div>
    </section>
  );
}
