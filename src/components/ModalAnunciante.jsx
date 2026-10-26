/* Modal "torna-te anunciante" — comprador/arrendador tenta anunciar. */
"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function ModalAnunciante({ aberto, fechar }) {
  useEffect(() => {
    if (!aberto) return undefined;
    const onKey = (e) => { if (e.key === "Escape") fechar(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto, fechar]);

  if (!aberto) return null;

  return (
    <div className="apx-modal-bg" role="presentation" onClick={fechar}>
      <div
        className="apx-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="anuncianteModalTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="apx-modal-x" type="button" aria-label="Fechar" onClick={fechar}>
          <i className="ph ph-x" aria-hidden="true"></i>
        </button>
        <span className="apx-modal-ic"><i className="ph ph-storefront" aria-hidden="true"></i></span>
        <h3 id="anuncianteModalTitle">Precisas de ser anunciante</h3>
        <p>Para cadastrar ou anunciar um imóvel, a tua conta tem de ser do tipo anunciante.</p>
        <div className="apx-modal-acts">
          <button className="apx-mbout" type="button" onClick={fechar}>Cancelar</button>
          <Link className="apx-btn" href="/dashboard?tab=conta" onClick={fechar}>Tornar-me anunciante</Link>
        </div>
      </div>
    </div>
  );
}

export { ModalAnunciante };
