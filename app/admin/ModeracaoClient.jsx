"use client";

import { useState } from "react";

export default function ModeracaoClient({ filaInicial = [] }) {
  const [fila, setFila] = useState(filaInicial);
  const [notas, setNotas] = useState({});
  const [motivos, setMotivos] = useState({});
  const [ocupado, setOcupado] = useState("");

  async function acao(imovel, tipo) {
    setOcupado(String(imovel.id));
    try {
      const res = await fetch("/api/admin/moderacao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imovel_id: imovel.id,
          acao: tipo,
          nota: notas[imovel.id] || "",
          motivo: motivos[imovel.id] || "outro",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Falhou");
      setFila((f) => f.filter((x) => String(x.id) !== String(imovel.id)));
    } catch (e) {
      alert(e.message);
    } finally {
      setOcupado("");
    }
  }

  if (!fila.length) return <p>Nenhum anúncio em revisão.</p>;

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {fila.map((imovel) => (
        <li key={imovel.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: "1rem", marginBottom: "1rem" }}>
          <strong>{imovel.titulo}</strong> — {imovel.local} · {imovel.preco} Kz
          {imovel.sla_excedido && <span style={{ color: "#b00" }}> · SLA 24h excedido</span>}
          <div>
            <input
              placeholder="Nota de correção (obrigatória para pedir correção)"
              value={notas[imovel.id] || ""}
              onChange={(e) => setNotas((n) => ({ ...n, [imovel.id]: e.target.value }))}
              style={{ width: "100%", marginTop: "0.5rem" }}
            />
            <select
              value={motivos[imovel.id] || "outro"}
              onChange={(e) => setMotivos((m) => ({ ...m, [imovel.id]: e.target.value }))}
            >
              <option value="fotos_nao_correspondem">Fotos não correspondem</option>
              <option value="preco_ou_area_incoerentes">Preço/área incoerentes</option>
              <option value="contacto_invalido">Contacto inválido</option>
              <option value="contacto_de_terceiros">Contacto de terceiros</option>
              <option value="duplicado">Duplicado</option>
              <option value="descricao_insuficiente">Descrição insuficiente</option>
              <option value="outro">Outro</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
            <button type="button" disabled={ocupado === String(imovel.id)} onClick={() => acao(imovel, "aprovar")}>Aprovar</button>
            <button type="button" disabled={ocupado === String(imovel.id)} onClick={() => acao(imovel, "pedir_correcao")}>Pedir correção</button>
            <button type="button" disabled={ocupado === String(imovel.id)} onClick={() => acao(imovel, "rejeitar")}>Rejeitar</button>
            <button type="button" disabled={ocupado === String(imovel.id)} onClick={() => acao(imovel, "suspender")}>Suspender</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
