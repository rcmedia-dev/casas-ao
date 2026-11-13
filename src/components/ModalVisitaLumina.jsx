"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { pedirVisita, slotsSugeridos } from "../visitas.js";
import { readLocalUser } from "../auth.js";

export default function ModalVisitaLumina({ aberto, fechar, imovel, anuncianteEmail }) {
  const [slot, setSlot] = useState("");
  const [enviado, setEnviado] = useState(false);
  const slots = slotsSugeridos();

  useEffect(() => {
    if (!aberto) return undefined;
    setSlot(slots[0]);
    setEnviado(false);
    const onKey = (e) => {
      if (e.key === "Escape") fechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto, fechar]);

  if (!aberto) return null;

  const confirmar = async () => {
    const user = readLocalUser();
    if (!user || !slot) return;
    pedirVisita({
      imovel: { id: imovel.id, title: imovel.title, cover: imovel.cover_image?.url || imovel.img, local: imovel.location?.label || imovel.local, preco: imovel.price?.amount || imovel.preco, period: imovel.price?.period || "total" },
      comprador: { ...user, email: user.email || "convidado@casas.ao" },
      anuncianteEmail,
      slot,
    });

    // Enviar lead para a base de dados SQLite
    try {
      await fetch(`/api/imoveis/${imovel.id || imovel.numeric_id}/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: user.nome || user.username || "Interessado",
          email: user.email,
          telefone: user.telefone || "",
          mensagem: `Pedido de visita agendado para ${slot}`,
          origem: "visita_agendada",
        }),
      });
    } catch {}

    setEnviado(true);
  };

  return (
    <div className="l-modal-bg" role="presentation" onClick={fechar}>
      <div className="l-modal" role="dialog" aria-modal="true" aria-labelledby="lMostrarVisitaTitle" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="l-modal-x" aria-label="Fechar" onClick={fechar}><i className="ph ph-x"></i></button>

        {enviado ? (
          <>
            <span className="l-modal-ic l-modal-ok"><i className="ph ph-calendar-check"></i></span>
            <h3 id="lMostrarVisitaTitle">Pedido de visita enviado</h3>
            <p>O anunciante vai confirmar a hora <strong>{slot}</strong>. Acompanha a resposta na aba <Link href="/dashboard?tab=visitas" onClick={fechar}>Visitas</Link> do teu painel.</p>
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
              {slots.map((s) => (
                <label key={s} className={`l-slot${slot === s ? " l-slot-on" : ""}`}>
                  <input type="radio" name="slot" value={s} checked={slot === s} onChange={() => setSlot(s)} />
                  <i className="ph ph-clock"></i> {s}
                </label>
              ))}
            </div>
            <div className="l-modal-acts">
              <button type="button" className="l-btn l-btn-outline" onClick={fechar}>Cancelar</button>
              <button type="button" className="l-btn l-btn-primary" onClick={confirmar}><i className="ph ph-check"></i> Confirmar visita</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
