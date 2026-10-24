/* Guarda os filtros atuais de /imoveis como pesquisa do comprador (localStorage) */
"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { readLocalUser } from "../auth.js";
import { guardarPesquisa } from "../pesquisas.js";
import { addNotificacao } from "../notificacoes.js";

export default function GuardarPesquisaBtn() {
  const params = useSearchParams();
  const [estado, setEstado] = useState("pronto"); // pronto | gravado | duplicado | erro
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const comFiltros = Array.from(params.keys()).filter((k) => k !== "_").length > 0;

  const guardar = () => {
    const consulta = new URLSearchParams(Array.from(params.entries()));
    const ok = guardarPesquisa(consulta);
    const user = readLocalUser();
    if (ok) {
      setEstado("gravado");
      if (user) addNotificacao(user.email, `Alerta ativado para a pesquisa "${ok.label}".`, "🔔");
    } else {
      setEstado("duplicado");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setEstado("pronto"), 2400);
  };

  if (!comFiltros) return null;

  return (
    <button
      type="button"
      className="pesq-save"
      onClick={guardar}
      aria-live="polite"
    >
      {estado === "gravado" && "Pesquisa guardada ✓"}
      {estado === "duplicado" && "Já está guardada ✓"}
      {estado === "pronto" && "Guardar pesquisa"}
    </button>
  );
}
