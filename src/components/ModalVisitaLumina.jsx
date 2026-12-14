"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { janelasDeVisita, apiFetch } from "../clienteApi.js";
import { readLocalUser } from "../auth.js";

export default function ModalVisitaLumina({ aberto, fechar, imovel, anuncianteEmail }) {
  const [janela, setJanela] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);
  const janelas = janelasDeVisita();

  useEffect(() => {
    if (!aberto) return undefined;
    setJanela(janelas[0]?.rotulo || "");
    setEnviado(false);
    setErro("");
    const onKey = (e) => {
      if (e.key === "Escape") fechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, fechar]);

  if (!aberto) return null;

  const confirmar = async () => {
    const user = readLocalUser();
    const escolhida = janelas.find((j) => j.rotulo === janela) || janelas[0];
    const imovelId = imovel.numeric_id || imovel.id;
    if (!user) {
      setErro("Entra na tua conta para pedir a visita.");
      return;
    }
    if (!escolhida || !imovelId) {
      setErro("Não foi possível preparar este horário. Tenta novamente.");
      return;
    }
    setAEnviar(true);
    setErro("");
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
      setEnviado(true);
    } catch (e) {
      setErro(
        e.status === 401
          ? "A tua sessão expirou. Entra novamente para pedir a visita."
          : e.message || "Não foi possível pedir a visita."
      );
    } finally {
      setAEnviar(false);
    }
  };

  return (
    <div className="l-modal-bg" role="presentation" onClick={fechar}>
      <div className="l-modal" role="dialog" aria-modal="true" aria-labelledby="lMostrarVisitaTitle" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="l-modal-x" aria-label="Fechar" onClick={fechar}><i className="ph ph-x"></i></button>

        {enviado ? (
          <>
            <span className="l-modal-ic l-modal-ok"><i className="ph ph-calendar-check"></i></span>
            <h3 id="lMostrarVisitaTitle">Pedido de visita enviado</h3>
            <p>O anunciante vai confirmar a hora <strong>{janela}</strong>. Acompanha a resposta na aba <Link href="/visitas" onClick={fechar}>Visitas</Link> do teu painel.</p>
            <div className="l-modal-acts">
              <button type="button" className="l-btn l-btn-primary" onClick={fechar}>Entendido</button>
            </div>
          </>
        ) : (
          <>
            <span className="l-modal-ic"><i className="ph ph-calendar-plus"></i></span>
            <h3 id="lMostrarVisitaTitle">Agendar visita</h3>
            <p className="l-modal-sub">{imovel.title || imovel.titulo}</p>
            <div className="l-slots">
              {janelas.map((j) => (
                <label key={j.rotulo} className={`l-slot${janela === j.rotulo ? " l-slot-on" : ""}`}>
                  <input type="radio" name="slot" value={j.rotulo} checked={janela === j.rotulo} onChange={() => setJanela(j.rotulo)} />
                  <i className="ph ph-clock"></i> {j.rotulo}
                </label>
              ))}
            </div>
            {erro && <p role="alert" style={{ color: "#b42318", fontSize: 14 }}>{erro}</p>}
            <div className="l-modal-acts">
              <button type="button" className="l-btn l-btn-outline" onClick={fechar}>Cancelar</button>
              <button type="button" className="l-btn l-btn-primary" onClick={confirmar} disabled={aEnviar}>
                <i className="ph ph-check"></i> {aEnviar ? "A enviar…" : "Confirmar visita"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
