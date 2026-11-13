"use client";
import { useEffect, useMemo, useState } from "react";
import { nota } from "../../src/lib/texto.js";

export default function ImobiliariasPage() {
  const [agencias, setAgencias] = useState([]);
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("Mais relevantes");

  useEffect(() => {
    fetch("/api/agencias")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.agencias) setAgencias(data.agencias);
      })
      .catch(() => {});
  }, []);

  const filtradas = useMemo(() => {
    const termo = q.trim().toLowerCase();
    let lista = agencias.filter((a) => {
      if (!termo) return true;
      return (
        String(a.nome || "").toLowerCase().includes(termo) ||
        String(a.cidade || "").toLowerCase().includes(termo)
      );
    });

    lista = [...lista];
    if (sortBy === "Mais imóveis") {
      lista.sort((a, b) => (b.total_imoveis || 0) - (a.total_imoveis || 0));
    } else if (sortBy === "A-Z") {
      lista.sort((a, b) => (String(a.nome) < String(b.nome) ? -1 : String(a.nome) > String(b.nome) ? 1 : 0));
    } else {
      lista.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return lista;
  }, [agencias, q, sortBy]);

  return (
    <>
      <section
        className="text-white"
        style={{
          background:
            "linear-gradient(120deg, rgba(7,149,214,.92), rgba(6,120,175,.92)), url('https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1600') center/cover",
        }}
      >
        <div className="max-w-page mx-auto px-6 py-12">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Imobiliárias</h1>
          <p className="text-[15px] opacity-90 mt-2">
            <span className="font-bold">{filtradas.length}</span> agências imobiliárias em Angola
          </p>
        </div>
      </section>

      <section className="sticky top-0 z-40 bg-white border-b border-line shadow-sm">
        <div className="max-w-page mx-auto px-4 py-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-[200px] border border-line rounded-md px-2">
              <i className="ph ph-magnifying-glass text-primary text-lg"></i>
              <input
                type="text"
                name="q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Pesquisar por nome ou cidade..."
                className="w-full py-2 font-sans text-[13px] outline-none"
              />
            </div>
            <div className="items-center gap-2 border border-line rounded-md px-2 hidden sm:flex">
              <i className="ph ph-sort-ascending text-primary text-lg"></i>
              <select
                name="sortBy"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-[13px] font-sans bg-transparent outline-none pr-0.5 py-2 cursor-pointer"
              >
                <option>Mais relevantes</option>
                <option>Mais imóveis</option>
                <option>Melhor avaliação</option>
                <option>A-Z</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-page mx-auto px-6">
          <div id="agency-results" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtradas.length > 0 ? (
              filtradas.map((a) => (
                <div
                  key={a.id}
                  className="bg-white border border-line rounded-md p-6 transition hover:-translate-y-1 hover:shadow-cardlg hover:border-primary flex flex-col gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-md bg-gradient-to-br from-accent to-orange text-white grid place-items-center font-extrabold text-[22px]">
                      {String(a.nome || "").charAt(0)}
                    </div>
                    <div>
                      <div className="text-[17px] font-bold leading-snug">
                        <a href={`/imobiliaria/${a.id}`} className="hover:text-primary transition">
                          {a.nome}
                        </a>
                      </div>
                      <div className="text-[13px] text-muted flex items-center gap-1.5 mt-0.5">
                        <i className="ph ph-map-pin"></i> {a.cidade}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted leading-relaxed">{a.descricao}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-line text-[13px] text-muted">
                    <div className="flex items-center gap-1.5">
                      <i className="ph ph-buildings"></i>
                      <strong className="text-primary font-bold">{a.total_imoveis}</strong>
                      {"\u00a0"}imóveis
                    </div>
                    <div className="flex items-center gap-1 text-accent font-bold">
                      <i className="ph-fill ph-star"></i> {nota(a.rating)}
                      <span className="text-muted font-medium text-xs ml-1">({a.reviews})</span>
                    </div>
                  </div>
                  <div className="mt-auto">
                    <a
                      href={`/imobiliaria/${a.id}`}
                      className="btn btn-primary btn-block !py-2.5 text-[13px]"
                    >
                      <i className="ph ph-info"></i> Ver detalhes
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 px-6 bg-white border border-dashed border-line rounded-md text-muted">
                <h3 className="text-lg text-ink mb-1.5">Sem resultados</h3>
                <p>Não encontrámos imobiliárias com esse critério.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
