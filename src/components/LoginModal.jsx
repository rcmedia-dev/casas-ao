/* Modal de login — aberta quando se tenta guardar favorito ou anunciar sem sessão iniciada. */
"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function ModalLogin({ aberto, fechar, acao = "guardar favoritos" }) {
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
        aria-labelledby="apxModalTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="apx-modal-x" type="button" aria-label="Fechar" onClick={fechar}>
          <i className="ph ph-x" aria-hidden="true"></i>
        </button>
        <span className="apx-modal-ic"><i className="ph ph-lock-key" aria-hidden="true"></i></span>
        <h3 id="apxModalTitle">Tem de fazer login</h3>
        <p>Para {acao}, inicie sessão na sua conta casas.ao.</p>
        <div className="apx-modal-acts">
          <Link className="apx-btn" href="/entrar" onClick={fechar}>Entrar</Link>
          <Link className="apx-mbout" href="/criar-conta" onClick={fechar}>Criar conta</Link>
        </div>
      </div>
    </div>
  );
}
