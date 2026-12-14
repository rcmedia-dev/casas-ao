"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../clienteApi.js";

const MENUS = {
  pedido: [{ estado: "cancelada", rotulo: "Cancelar" }],
  confirmada: [{ estado: "cancelada", rotulo: "Cancelar" }],
};

/* Acções permitidas ligadas à mesma API usada no pedido. */
export default function VisitaAcoes({ visita }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState("");

  const opcoes = MENUS[visita.estado] || [];
  if (!opcoes.length) return null;

  async function mudar(estado) {
    setAEnviar(estado);
    setErro("");
    try {
      await apiFetch("/api/visitas", { method: "PATCH", body: { id: visita.id, estado } });
      router.refresh();
    } catch (e) {
      setErro(e.status === 401 ? "A tua sessão expirou." : e.message || "Não foi possível actualizar a visita.");
    } finally {
      setAEnviar("");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {opcoes.map((o) => (
        <button
          key={o.estado}
          type="button"
          className="btn btn-outline btn-sm"
          disabled={aEnviar === o.estado}
          onClick={() => mudar(o.estado)}
        >
          {aEnviar === o.estado ? "A actualizar…" : o.rotulo}
        </button>
      ))}
      {erro && <span role="alert" className="text-[13px] font-semibold" style={{ color: "#b42318" }}>{erro}</span>}
    </div>
  );
}
