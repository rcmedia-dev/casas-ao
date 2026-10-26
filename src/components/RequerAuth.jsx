/* Guarda de rotas client-side — a sessão vive em localStorage (só legível no cliente),
   por isso a verificação ocorre no mount; com sessão renderiza os filhos, sem sessão
   mostra ecrã de "Acesso restrito" com Entrar / Criar conta. */
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { isAuthed } from "../auth";

export default function RequerAuth({ children }) {
  const [ok, setOk] = useState(null);

  useEffect(() => { setOk(isAuthed()); }, []);

  if (ok === null) {
    return <div className="req-load" aria-live="polite">A verificar a sessão…</div>;
  }

  if (!ok) {
    return (
      <section className="req-guard" aria-labelledby="reqTitle">
        <div className="req-card">
          <span className="apx-modal-ic"><i className="ph ph-lock-key" aria-hidden="true"></i></span>
          <h1 id="reqTitle">Acesso restrito</h1>
          <p>Tem de fazer login para aceder a esta página.</p>
          <div className="apx-modal-acts req-acts">
            <Link className="apx-btn" href="/entrar">Entrar</Link>
            <Link className="req-bout" href="/criar-conta">Criar conta</Link>
          </div>
          <Link className="req-voltar" href="/">← Voltar à página inicial</Link>
        </div>
      </section>
    );
  }

  return children;
}
