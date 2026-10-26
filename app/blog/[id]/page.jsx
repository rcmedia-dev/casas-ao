/* Detalhe do artigo — redesign Doma: coluna única centrada, citação destaque, relacionados */
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS, BLOG_POST_BODY } from "../../../src/blogData";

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

  const relPool = BLOG_POSTS.filter((x) => x.id !== p.id);
  const relacionados = [
    ...relPool.filter((x) => x.category === p.category),
    ...relPool,
  ]
    .filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  return (
    <section className="container" id="artigo" aria-labelledby="postTitle">
      <article className="bpartigo">
        <Link className="bpvolta" href="/blog">← Todos os artigos</Link>

        <div className="bmeta" aria-label="Detalhes do artigo">
          <span className={"bchip bchip-" + p.category.toLowerCase()}>{p.category}</span>
          <span>{fmtShort(p.date)} · {p.minutes} min de leitura</span>
          <span>{p.author}</span>
        </div>
        <h1 id="postTitle">{p.title}</h1>

        <Image
          className="bpcapes"
          src={p.img}
          alt={p.excerpt}
          width={1200}
          height={525}
          sizes="(max-width: 840px) 100vw, 800px"
          priority
        />

        <div className="bpbody">
          {body.paragraphs.slice(0, 1).map((t, i) => <p key={i}>{t}</p>)}
          {body.quote && <blockquote className="bpquote">{body.quote}</blockquote>}
          {body.paragraphs.slice(1).map((t, i) => <p key={i}>{t}</p>)}
        </div>

        <div className="bbpautor">
          <span className="bavatar" aria-hidden="true">{initials(p.author)}</span>
          <div>
            <b>{p.author}</b>
            <small>Escreve sobre {p.category.toLowerCase()} no blog do casas.ao · Angola</small>
          </div>
        </div>

        <h4 style={{ margin: "26px 0 10px", fontSize: ".8rem" }}>Tags</h4>
        <div className="bltags">
          {p.tags.map((t) => (
            <Link key={t} href={"/blog?q=" + encodeURIComponent(t)}>{t}</Link>
          ))}
        </div>

        <div className="brela">
          <h2>Artigos relacionados</h2>
          <div className="blgrid brela-g">
            {relacionados.map((r) => (
              <Link className="bpcard" href={"/blog/" + r.id} key={r.id}>
                <span className="bpcard-img">
                  <Image src={r.img} alt="" width={400} height={240} loading="lazy" />
                </span>
                <span className="bpcard-body">
                  <span className="bmeta">
                    <span className={"bchip bchip-" + r.category.toLowerCase()}>{r.category}</span>
                    <span>{fmtShort(r.date)} · {r.minutes} min</span>
                  </span>
                  <span className="bpcard-t">{r.title}</span>
                  <span className="bpcard-ler">Ler artigo →</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}
