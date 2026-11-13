"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ModalLoginLumina({ aberto, fechar, acao = "continuares" }) {
  const router = useRouter();

  useEffect(() => {
    if (!aberto) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") fechar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto, fechar]);

  if (!aberto) return null;

  const entrar = () => {
    fechar();
    router.push("/entrar");
  };

  return (
    <div className="l-modal-bg" role="presentation" onClick={fechar}>
      <div className="l-modal" role="dialog" aria-modal="true" aria-labelledby="lModalLoginTitle" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="l-modal-x" aria-label="Fechar" onClick={fechar}><i className="ph ph-x"></i></button>
        <span className="l-modal-ic"><i className="ph ph-lock-key"></i></span>
        <h3 id="lModalLoginTitle">Tem de fazer login</h3>
        <p>Para {acao}, inicie sessão na sua conta casas.ao.</p>
        <div className="l-modal-acts">
          <button type="button" className="l-btn l-btn-outline" onClick={fechar}>Cancelar</button>
          <button type="button" className="l-btn l-btn-primary" onClick={entrar}><i className="ph ph-sign-in"></i> Entrar</button>
        </div>
      </div>
    </div>
  );
}
