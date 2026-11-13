"use client";
import { useEffect, useState, use } from "react";
import PropertyCard from "../../../src/components/PropertyCard";
import { nota } from "../../../src/lib/texto.js";

export default function AgentePage({ params }) {
  const { id } = use(params);
  const [agent, setAgent] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let activo = true;
    fetch(`/api/agentes/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!activo) return;
        if (data && !data.error) {
          setAgent(data);
          document.title = `${data.nome} — Casas.ao`;
        }
      })
      .catch(() => {})
      .finally(() => {
        if (activo) setCarregando(false);
      });
    return () => {
      activo = false;
    };
  }, [id]);

  if (carregando) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center text-muted">
        <i className="ph ph-spinner-gap text-3xl animate-spin mb-2"></i>
        <p>A carregar agente...</p>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Agente não encontrado</h2>
        <a href="/agentes" className="btn btn-primary">Ver todos os agentes</a>
      </div>
    );
  }

  const imoveis = agent.imoveis || [];

  return (
    <div className="max-w-page mx-auto px-6 pt-5">
      <div className="flex items-center gap-2 text-[13px] text-muted mb-5">
        <a href="/" className="text-primary hover:underline">Início</a>
        <i className="ph ph-caret-right text-xs opacity-60"></i>
        <a href="/agentes" className="text-primary hover:underline">Agentes</a>
        <i className="ph ph-caret-right text-xs opacity-60"></i>
        <span>{agent.nome}</span>
      </div>

      <div className="grid md:grid-cols-[300px_1fr] gap-10 py-5 pb-20 items-start">
        <div className="bg-white border border-line rounded-md p-6 shadow-card">
          <div className="text-center mb-5">
            <div className="w-[120px] h-[120px] rounded-md overflow-hidden mx-auto mb-3 bg-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={agent.foto} alt={agent.nome} className="w-full h-full object-cover" />
            </div>
            <h2 className="text-[22px] font-extrabold mb-1">{agent.nome}</h2>
            <p className="text-muted text-sm">{agent.role}</p>
            <div className="flex items-center justify-center gap-1 text-accent font-bold mt-2">
              <i className="ph-fill ph-star"></i> {nota(agent.rating)}
            </div>
          </div>

          <div className="pt-4 border-t border-line">
            <div className="grid grid-cols-3 gap-3 text-center text-[13px] mb-5">
              <div>
                <strong className="block text-primary text-lg">{agent.total_imoveis || 0}</strong>
                <span className="text-muted">Imóveis</span>
              </div>
              <div>
                <strong className="block text-primary text-lg">{agent.anos_experiencia}</strong>
                <span className="text-muted">Anos</span>
              </div>
              <div>
                <strong className="block text-primary text-lg">{agent.vendas}</strong>
                <span className="text-muted">Vendas</span>
              </div>
            </div>

            {agent.especialidades ? (
              <div className="flex flex-wrap gap-1.5 mb-5">
                {(agent.especialidades_list || []).map((f) => (
                  <span key={f} className="px-2.5 py-1 rounded-md border border-line text-[12px] font-medium">
                    {f}
                  </span>
                ))}
              </div>
            ) : null}

            {(agent.telefone || agent.email) && (
              <div className="flex flex-col gap-2.5 text-[14px] mb-5">
                {agent.telefone && (
                  <a
                    href={`tel:${agent.telefone.replace(/ /g, "")}`}
                    className="flex items-center gap-2.5 hover:text-primary transition"
                  >
                    <i className="ph ph-phone text-primary text-lg"></i> {agent.telefone}
                  </a>
                )}
                {agent.email && (
                  <a
                    href={`mailto:${agent.email}`}
                    className="flex items-center gap-2.5 hover:text-primary transition"
                  >
                    <i className="ph ph-envelope text-primary text-lg"></i> {agent.email}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-extrabold mb-4">Sobre {agent.nome}</h2>
          <p className="text-muted leading-relaxed mb-8">{agent.bio}</p>

          {imoveis.length > 0 ? (
            <>
              <h3 className="text-xl font-extrabold mb-5">Imóveis de {agent.nome}</h3>
              <div className="grid sm:grid-cols-2 gap-6">
                {imoveis.map((p) => (
                  <PropertyCard key={p.id || p.numeric_id} p={p} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-16 px-6 bg-white border border-dashed border-line rounded-md text-muted">
              <h3 className="text-lg text-ink mb-1.5">Sem imóveis publicados</h3>
              <p>Este agente ainda não tem imóveis em carteira.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
