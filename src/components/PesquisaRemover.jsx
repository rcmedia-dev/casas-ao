"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../clienteApi.js";

export default function PesquisaRemover({ id }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  async function remover() {
    setAEnviar(true);
    setErro("");
    try {
      await apiFetch("/api/pesquisas", { method: "DELETE", body: { id } });
      router.refresh();
    } catch (e) {
      setErro(e.status === 401 ? "A tua sessão expirou." : e.message || "Não foi possível remover a pesquisa.");
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn btn-outline btn-sm" disabled={aEnviar} onClick={remover}>
        {aEnviar ? "A remover…" : "Remover"}
      </button>
      {erro && <span role="alert" className="text-[13px] font-semibold" style={{ color: "#b42318" }}>{erro}</span>}
    </div>
  );
}
