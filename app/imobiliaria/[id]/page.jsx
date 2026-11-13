"use client";
import { useEffect, useState, use } from "react";
import PropertyCard from "../../../src/components/PropertyCard";
import { intcomma, nota } from "../../../src/lib/texto.js";

export default function ImobiliariaPage({ params }) {
  const { id } = use(params);
  const [agency, setAgency] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let activo = true;
    fetch(`/api/agencias/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!activo) return;
        if (data && !data.error) {
          setAgency(data);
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
        <p>A carregar imobiliária...</p>
      </div>
    );
  }

  if (!agency) {
    return (
      <div className="max-w-page mx-auto px-6 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Imobiliária não encontrada</h2>
        <a href="/imobiliarias" className="btn btn-primary">Ver todas as imobiliárias</a>
      </div>
    );
  }

  const imoveis = agency.imoveis || [];

  return (
    <div className="max-w-page mx-auto px-6 pt-5">
      <div className="flex items-center gap-2 text-[13px] text-muted mb-5">
        <a href="/" className="text-primary hover:underline">Início</a>
        <i className="ph ph-caret-right text-xs opacity-60"></i>
        <a href="/imobiliarias" className="text-primary hover:underline">Imobiliárias</a>
        <i className="ph ph-caret-right text-xs opacity-60"></i>
        <span>{agency.nome}</span>
      </div>

      <div className="grid md:grid-cols-[300px_1fr] gap-10 py-5 pb-20 items-start">
        <div className="bg-white border border-line rounded-md p-6 shadow-card">
          <div className="text-center mb-5">
            <div className="w-[120px] h-[120px] rounded-md bg-gradient-to-br from-accent to-orange text-white grid place-items-center font-extrabold text-4xl mx-auto mb-3">
              {String(agency.nome || "").charAt(0)}
            </div>
            <h2 className="text-[22px] font-extrabold mb-1">{agency.nome}</h2>
            <p className="text-muted text-sm flex items-center justify-center gap-1.5">
              <i className="ph ph-map-pin"></i> {agency.cidade}
            </p>
            <div className="flex items-center justify-center gap-1 text-accent font-bold mt-2">
              <i className="ph-fill ph-star"></i> {nota(agency.rating)}
              <span className="text-muted font-medium text-xs ml-1">({agency.reviews} avaliações)</span>
            </div>
          </div>
          <div className="pt-4 border-t border-line">
            <div className="flex justify-around text-center text-[13px] mb-5">
              <div>
                <strong className="block text-primary text-lg">{agency.total_imoveis}</strong>
                <span className="text-muted">Imóveis</span>
              </div>
              <div>
                <strong className="block text-primary text-lg">{nota(agency.rating)}</strong>
                <span className="text-muted">Rating</span>
              </div>
            </div>
          </div>
          {(agency.telefone || agency.email || agency.site || agency.morada) && (
            <div className="mt-6 pt-5 border-t border-line">
              <h3 className="text-sm font-bold uppercase tracking-wide text-muted mb-3">Contactos</h3>
              <div className="flex flex-col gap-2.5 text-[14px]">
                {agency.telefone && (
                  <a
                    href={`tel:${agency.telefone.replace(/ /g, "")}`}
                    className="flex items-center gap-2.5 hover:text-primary transition"
                  >
                    <i className="ph ph-phone text-primary text-lg"></i> {agency.telefone}
                  </a>
                )}
                {agency.email && (
                  <a
                    href={`mailto:${agency.email}`}
                    className="flex items-center gap-2.5 hover:text-primary transition"
                  >
                    <i className="ph ph-envelope text-primary text-lg"></i> {agency.email}
                  </a>
                )}
                {agency.site && (
                  <a
                    href={agency.site}
                    target="_blank"
                    rel="noopener"
                    className="flex items-center gap-2.5 hover:text-primary transition"
                  >
                    <i className="ph ph-globe text-primary text-lg"></i> {String(agency.site).replace(/https:\/\//g, "")}
                  </a>
                )}
                {agency.morada && (
                  <span className="flex items-center gap-2.5 text-muted">
                    <i className="ph ph-map-pin text-primary text-lg"></i> {agency.morada}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-extrabold mb-4">Sobre {agency.nome}</h2>
          <p className="text-muted leading-relaxed mb-8">{agency.descricao}</p>

          <div className="grid sm:grid-cols-2 gap-6 mb-10">
            <div className="bg-white border border-line rounded-md p-5 text-center">
              <strong className="block text-2xl font-extrabold text-primary">
                {intcomma(agency.total_imoveis)}
              </strong>
              <span className="text-muted text-[13px]">Imóveis publicados</span>
            </div>
            <div className="bg-white border border-line rounded-md p-5 text-center">
              <strong className="block text-2xl font-extrabold text-orange">
                {nota(agency.rating)}
                <i className="ph-fill ph-star text-lg align-top"></i>
              </strong>
              <span className="text-muted text-[13px]">Avaliação média</span>
            </div>
            <div className="bg-white border border-line rounded-md p-5 text-center">
              <strong className="block text-2xl font-extrabold text-ink">{agency.cidade}</strong>
              <span className="text-muted text-[13px]">Região de atuação</span>
            </div>
          </div>

          <div className="bg-white border border-line rounded-md p-7 flex flex-wrap items-center justify-between gap-5">
            <div>
              <h3 className="text-lg font-bold">Imóveis da {agency.nome}</h3>
              <p className="text-muted text-sm mt-1">Explore todos os imóveis disponíveis desta imobiliária.</p>
            </div>
            <a href="/imoveis" className="btn btn-primary">
              Ver todos no portal <i className="ph ph-arrow-right"></i>
            </a>
          </div>

          {imoveis.length > 0 && (
            <>
              <h3 className="text-xl font-extrabold mt-10 mb-5">Imóveis em destaque</h3>
              <div className="grid sm:grid-cols-2 gap-6">
                {imoveis.map((p) => (
                  <PropertyCard key={p.id || p.numeric_id} p={p} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
