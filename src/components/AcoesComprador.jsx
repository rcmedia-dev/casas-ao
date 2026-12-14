/* Ações do comprador na página do imóvel: falar com o anunciante (lead),
   pedir visita e denunciar — tudo contra as APIs reais. */
"use client";
import { useEffect, useState } from "react";
import { readLocalUser } from "../auth.js";
import { registarVisto } from "../historico.js";
import { apiFetch, janelasDeVisita } from "../clienteApi.js";

export default function AcoesComprador({ imovel }) {
  const [user, setUser] = useState(null);
  const [texto, setTexto] = useState("");
  const [estadoMsg, setEstadoMsg] = useState(""); // pronto|enviado|erro
  const [janelaRotulo, setJanelaRotulo] = useState("");
  const [estadoVisita, setEstadoVisita] = useState(""); // pronto|pedida|erro
  const [denunciado, setDenunciado] = useState(false);
  const [erroDenuncia, setErroDenuncia] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const janelas = janelasDeVisita();

  useEffect(() => {
    setUser(readLocalUser());
    registarVisto(imovel.id);
  }, [imovel.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setJanelaRotulo(janelas[0]?.rotulo || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const imovelId = imovel.numeric_id || imovel.id;

  const enviar = async () => {
    if (!texto.trim() || aEnviar) return;
    setAEnviar(true);
    setEstadoMsg("");
    try {
      await apiFetch(`/api/imoveis/${imovelId}/lead`, {
        method: "POST",
        body: { mensagem: texto.trim(), origem: "detalhe_imovel" },
      });
      setTexto("");
      setEstadoMsg("enviado");
    } catch (e) {
      setEstadoMsg("erro");
    } finally {
      setAEnviar(false);
    }
  };

  const pedir = async () => {
    const escolhida = janelas.find((j) => j.rotulo === janelaRotulo) || janelas[0];
    if (!escolhida || aEnviar) return;
    setAEnviar(true);
    setEstadoVisita("");
    try {
      await apiFetch("/api/visitas", {
        method: "POST",
        body: {
          imovel_id: imovelId,
          agente_id: imovel.agent?.id || imovel.agent_id || "",
          inicio: escolhida.inicio,
          fim: escolhida.fim,
          nota: `Pedido de visita: ${imovel.title || imovel.titulo || ""}`,
        },
      });
      setEstadoVisita("pedida");
    } catch (e) {
      setEstadoVisita("erro");
    } finally {
      setAEnviar(false);
    }
  };

  const denunciar = async () => {
    if (denunciado || aEnviar) return;
    setAEnviar(true);
    setErroDenuncia("");
    try {
      await apiFetch(`/api/imoveis/${imovelId}/denuncia`, {
        method: "POST",
        body: { motivo: "Denúncia registada a partir do anúncio" },
      });
      setDenunciado(true);
    } catch {
      setErroDenuncia("Não foi possível registar a denúncia. Tenta novamente.");
    } finally {
      setAEnviar(false);
    }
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
          <p className="dfine">Mensagem enviada ✓ — o anunciante recebe o teu contacto.</p>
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
            {estadoMsg === "erro" && <p role="alert" className="dfine" style={{ color: "#b42318" }}>Não foi possível enviar. Tenta novamente.</p>}
            <button className="dbtn prim" type="button" onClick={enviar} disabled={aEnviar || !texto.trim()}>
              {aEnviar ? "A enviar…" : "Enviar mensagem"}
            </button>
          </>
        )}
      </div>

      <div className="dacoes-bloco">
        <b>Marcar visita</b>
        {estadoVisita === "pedida" ? (
          <p className="dfine">Visita pedida ✓ — acompanha em <a href="/visitas">Visitas</a>.</p>
        ) : (
          <>
            <select className="dfield" value={janelaRotulo} onChange={(e) => setJanelaRotulo(e.target.value)} aria-label="Escolher janela de visita">
              {janelas.map((j) => (
                <option key={j.rotulo} value={j.rotulo}>{j.rotulo}</option>
              ))}
            </select>
            {estadoVisita === "erro" && <p role="alert" className="dfine" style={{ color: "#b42318" }}>Não foi possível pedir a visita. Escolhe outra janela.</p>}
            <button className="dbtn" type="button" onClick={pedir} disabled={aEnviar || !janelaRotulo}>
              {aEnviar ? "A enviar…" : "Pedir nesta janela"}
            </button>
          </>
        )}
      </div>

      <button className="ddenuncia" type="button" onClick={denunciar} disabled={denunciado || aEnviar}>
        {denunciado ? "Denúncia registada ✓" : "Denunciar este anúncio"}
      </button>
      {erroDenuncia && <p role="alert" className="dfine" style={{ color: "#b42318" }}>{erroDenuncia}</p>}
    </div>
  );
}
