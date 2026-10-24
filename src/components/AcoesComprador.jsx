/* Ações do comprador na página do imóvel: falar com o anunciante, pedir visita, denunciar (demo local) */
"use client";
import { useEffect, useState } from "react";
import { readLocalUser } from "../auth.js";
import { registarVisto } from "../historico.js";
import { criarThread } from "../mensagens.js";
import { pedirVisita, slotsSugeridos } from "../visitas.js";
import { addNotificacao } from "../notificacoes.js";

const ANUNCIANTE_DEMO = { email: "demo-anunciante@casas.ao", nome: "Anunciante (demo)" };

export default function AcoesComprador({ imovel }) {
  const [user, setUser] = useState(null);
  const [texto, setTexto] = useState("");
  const [estadoMsg, setEstadoMsg] = useState(""); // pronto|enviado
  const [slot, setSlot] = useState("");
  const [estadoVisita, setEstadoVisita] = useState(""); // pronto|pedida
  const [denunciado, setDenunciado] = useState(false);

  useEffect(() => {
    setUser(readLocalUser());
    registarVisto(imovel.id);
  }, [imovel.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setSlot(slotsSugeridos()[0] || "");
  }, []);

  const enviar = () => {
    if (!texto.trim()) return;
    criarThread({
      imovel: { id: imovel.id, titulo: imovel.title },
      comprador: user,
      anunciante: ANUNCIANTE_DEMO,
      texto,
    });
    addNotificacao(user.email, `Mensagem enviada sobre "${imovel.title}".`, "✉");
    setTexto("");
    setEstadoMsg("enviado");
  };

  const pedir = () => {
    if (!slot) return;
    pedirVisita({
      imovel: { id: imovel.id, titulo: imovel.title },
      comprador: user,
      anuncianteEmail: ANUNCIANTE_DEMO.email,
      slot,
    });
    addNotificacao(user.email, `Visita pedida para ${slot} — "${imovel.title}".`, "▣");
    setEstadoVisita("pedida");
  };

  if (!user) {
    return (
      <p className="dauto">
        <a href="/entrar">Entra</a> ou <a href="/criar-conta">cria conta</a> para falar com o anunciante e marcar visita.
      </p>
    );
  }

  return (
    <div className="dacoes">
      <div className="dacoes-bloco">
        <b>Falar com o anunciante</b>
        {estadoMsg === "enviado" ? (
          <p className="dfine">Mensagem enviada ✓ — o anunciante responde no teu painel.</p>
        ) : (
          <>
            <textarea
              className="dfield"
              rows="3"
              placeholder={`${imovel.title}: tenho interesse, podemos combinar?`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength="600"
            />
            <button className="dbtn prim" type="button" onClick={enviar}>Enviar mensagem</button>
          </>
        )}
      </div>

      <div className="dacoes-bloco">
        <b>Marcar visita</b>
        {estadoVisita === "pedida" ? (
          <p className="dfine">Visita pedida ✓ — aparece no teu painel.</p>
        ) : (
          <>
            <select className="dfield" value={slot} onChange={(e) => setSlot(e.target.value)} aria-label="Escolher janela de visita">
              {slotsSugeridos().map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button className="dbtn" type="button" onClick={pedir}>Pedir nesta janela</button>
          </>
        )}
      </div>

      <button className="ddenuncia" type="button" onClick={() => { setDenunciado(true); addNotificacao(user.email, "Denúncia registada — a equipa vai revisar o anúncio.", "⚖"); }}>
        {denunciado ? "Denúncia registada ✓" : "Denunciar este anúncio"}
      </button>
    </div>
  );
}
