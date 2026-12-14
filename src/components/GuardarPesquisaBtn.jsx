/* Guarda os filtros atuais de /imoveis como pesquisa do comprador (API real) */
"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "../clienteApi.js";
import { descricaoDaPesquisa } from "../pesquisas.js";

export default function GuardarPesquisaBtn() {
  const params = useSearchParams();
  const [estado, setEstado] = useState("pronto"); // pronto | gravado | erro
  const [mensagem, setMensagem] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const comFiltros = Array.from(params.keys()).filter((k) => k !== "_").length > 0;

  const guardar = async () => {
    const filtros = Object.fromEntries(
      Array.from(params.entries()).filter(([k]) => k !== "_" && k !== "query")
    );
    setEstado("a-guardar");
    setMensagem("");
    try {
      await apiFetch("/api/pesquisas", {
        method: "POST",
        body: { filtros, canal: "email", frequencia: "diaria" },
      });
      setEstado("gravado");
      setMensagem(`Alerta ativado para "${descricaoDaPesquisa(filtros)}".`);
    } catch (e) {
      setEstado("erro");
      setMensagem(
        e.status === 401
          ? "Entra na tua conta para guardares esta pesquisa."
          : e.message || "Não foi possível guardar a pesquisa."
      );
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setEstado("pronto");
      setMensagem("");
    }, 3200);
  };

  if (!comFiltros) return null;

  return (
    <button
      type="button"
      className="pesq-save"
      onClick={guardar}
      aria-live="polite"
      disabled={estado === "a-guardar"}
    >
      {estado === "gravado" && (mensagem || "Pesquisa guardada ✓")}
      {estado === "erro" && (mensagem || "Erro ao guardar")}
      {estado === "a-guardar" && "A guardar…"}
      {estado === "pronto" && "Guardar pesquisa"}
    </button>
  );
}
