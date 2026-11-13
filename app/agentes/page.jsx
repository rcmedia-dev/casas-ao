"use client";
import { useEffect, useState } from "react";
import { nota } from "../../src/lib/texto.js";

export default function AgentesPage() {
  const [agentes, setAgentes] = useState([]);

  useEffect(() => {
    fetch("/api/agentes")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.agentes) setAgentes(data.agentes);
      })
      .catch(() => {});
  }, []);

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
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Os nossos agentes</h1>
          <p className="text-[15px] opacity-90 mt-2">
            <span className="font-bold">{agentes.length}</span> consultores experientes e dedicados a
            ajudá-lo em cada passo.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-page mx-auto px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agentes.map((a) => (
              <article key={a.id} className="bg-white border border-line rounded-md p-6 hover:border-primary transition">
                <div className="flex items-center gap-4 mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.foto} alt={a.nome} className="w-14 h-14 rounded-md object-cover" />
                  <div>
                    <strong className="block text-base font-bold">{a.nome}</strong>
                    <small className="text-[13px] font-semibold text-primary">{a.role}</small>
                  </div>
                  {a.rating ? (
                    <span className="ml-auto text-[13px] font-bold text-accent">
                      <i className="ph-fill ph-star"></i> {nota(a.rating)}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(a.especialidades_list || []).map((f) => (
                    <span key={f} className="px-3 py-1.5 rounded-md border border-line text-[12.5px] font-medium">
                      {f}
                    </span>
                  ))}
                </div>
                <div className="text-[12.5px] text-muted mb-4">
                  <i className="ph ph-buildings mr-1 text-primary"></i>
                  {a.total_imoveis || 0} imóveis · {a.anos_experiencia}+ anos
                  {a.vendas ? (
                    <>
                      {" · "}
                      <strong className="text-ink">{a.vendas}</strong> vendas
                    </>
                  ) : null}
                </div>
                <a href={`/agente/${a.id}`} className="btn btn-primary btn-block !py-2.5 text-[13px]">
                  Ver detalhes <i className="ph ph-arrow-right"></i>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
