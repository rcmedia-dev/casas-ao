"use client";
import { useEffect, useMemo, useState } from "react";

const HERO_BG =
  "linear-gradient(120deg, rgba(7,149,214,.92), rgba(6,120,175,.92)), url('https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1600') center/cover";

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [sort, setSort] = useState("recentes");

  useEffect(() => {
    fetch("/api/blog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.posts) setPosts(data.posts);
      })
      .catch(() => {});
  }, []);

  const cats = useMemo(() => {
    const vistas = [];
    const ordenados = [...posts].sort((a, b) =>
      String(b.criado_em || "").localeCompare(String(a.criado_em || ""))
    );
    for (const p of ordenados) {
      if (p.cat && !vistas.includes(p.cat)) vistas.push(p.cat);
    }
    return vistas;
  }, [posts]);

  const filtrados = useMemo(() => {
    const termo = q.trim().toLowerCase();
    let lista = posts.filter((p) => {
      if (termo) {
        const alvo = `${p.titulo || ""} ${p.excerpt || ""} ${p.autor || ""}`.toLowerCase();
        if (!alvo.includes(termo)) return false;
      }
      if (cat && p.cat !== cat) return false;
      return true;
    });

    lista = [...lista];
    if (sort === "antigos") {
      lista.sort((a, b) => String(a.criado_em || "").localeCompare(String(b.criado_em || "")));
    } else if (sort === "az") {
      lista.sort((a, b) => (String(a.titulo) < String(b.titulo) ? -1 : String(a.titulo) > String(b.titulo) ? 1 : 0));
    } else if (sort === "za") {
      lista.sort((a, b) => (String(b.titulo) < String(a.titulo) ? -1 : String(b.titulo) > String(a.titulo) ? 1 : 0));
    } else {
      lista.sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")));
    }
    return lista;
  }, [posts, q, cat, sort]);

  const limpar = () => {
    setQ("");
    setCat("");
    setSort("recentes");
  };

  return (
    <>
      <section className="text-white" style={{ background: HERO_BG }}>
        <div className="max-w-page mx-auto px-6 py-12">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Blog Casas.ao</h1>
          <p className="text-[15px] opacity-90 mt-2">
            <span className="font-bold">{filtrados.length}</span> artigos — dicas, novidades e tendências do
            mercado imobiliário.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-page mx-auto px-6">
          {cats.length > 0 && (
            <form
              onSubmit={(e) => e.preventDefault()}
              className="sticky top-0 z-40 bg-white border-b border-line shadow-sm"
            >
              <div className="flex items-center gap-1.5 py-2">
                <div className="relative flex-1 min-w-[180px] border border-line rounded-md px-3 flex items-center">
                  <i className="ph ph-magnifying-glass text-primary text-lg"></i>
                  <input
                    type="text"
                    name="q"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Pesquisar artigos..."
                    className="w-full py-2 pl-2.5 text-sm outline-none"
                  />
                </div>
                <div className="flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-bookmark-simple text-primary text-lg"></i>
                  <select
                    name="cat"
                    value={cat}
                    onChange={(e) => setCat(e.target.value)}
                    className="py-2 pl-1 pr-2 text-sm outline-none bg-transparent min-w-[150px] max-sm:min-w-[110px]"
                  >
                    <option value="">Todas as categorias</option>
                    {cats.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1 border border-line rounded-md px-2 max-sm:hidden">
                  <i className="ph ph-sort-descending text-primary text-lg"></i>
                  <select
                    name="sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="py-2 pl-1 pr-2 text-sm outline-none bg-transparent"
                  >
                    <option value="recentes">Mais recentes</option>
                    <option value="antigos">Mais antigos</option>
                    <option value="az">A-Z</option>
                    <option value="za">Z-A</option>
                  </select>
                </div>
                <button className="btn btn-primary !px-4 !py-2 text-[13px] flex-shrink-0" type="submit">
                  <i className="ph ph-funnel"></i> <span className="max-sm:hidden">Filtrar</span>
                </button>
                {(q || cat || sort !== "recentes") && (
                  <button type="button" onClick={limpar} className="btn btn-ghost !px-4 !py-2 text-[13px] flex-shrink-0">
                    <i className="ph ph-x"></i> <span className="max-sm:hidden">Limpar</span>
                  </button>
                )}
              </div>
            </form>
          )}

          {filtrados.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-7">
              {filtrados.map((p) => (
                <a
                  key={p.id}
                  href={`/blog/${p.id}`}
                  className="bg-white border border-line rounded-md overflow-hidden transition block"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-200">
                    {p.img && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={p.img}
                        alt={p.titulo}
                        className="w-full h-full object-cover transition duration-500 hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <span className="inline-block text-[11px] font-bold text-primary uppercase tracking-widest mb-2">
                      {p.cat}
                    </span>
                    <h3 className="text-[17px] font-bold mb-2 leading-snug">{p.titulo}</h3>
                    <p className="text-sm text-muted leading-relaxed">{p.excerpt}</p>
                    <div className="text-xs text-muted mt-3.5 flex items-center gap-3 flex-wrap">
                      <span className="inline-flex items-center gap-1"><i className="ph ph-user"></i> {p.autor}</span>
                      <span className="inline-flex items-center gap-1"><i className="ph ph-calendar"></i> {p.data}</span>
                      <span className="inline-flex items-center gap-1"><i className="ph ph-clock"></i> {p.leitura}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 px-6 bg-white border border-dashed border-line rounded-md text-muted">
              <h3 className="text-lg text-ink mb-1.5">Nenhum artigo encontrado</h3>
              <p>Tente outra pesquisa ou limpe os filtros.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
