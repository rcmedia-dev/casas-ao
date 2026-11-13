"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { notificacoesDe, marcarTodasLidas } from "../notificacoes";

export default function DashboardTopActions({
  email,
  nome,
  inicial,
  searchHref,
  searchLabel,
  searchValue,
  showSearch,
  nPendencias = 0,
  pendenciasHref,
}) {
  const [notificacoes, setNotificacoes] = useState([]);
  const [aberto, setAberto] = useState(false);
  const painelRef = useRef(null);

  useEffect(() => {
    setNotificacoes(email ? notificacoesDe(email) : []);
  }, [email]);

  useEffect(() => {
    if (!aberto) return;
    const aoClicarFora = (evento) => {
      if (painelRef.current && !painelRef.current.contains(evento.target)) setAberto(false);
    };
    const aoPremirTecla = (evento) => {
      if (evento.key === "Escape") {
        setAberto(false);
        painelRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoPremirTecla);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoPremirTecla);
    };
  }, [aberto]);

  const porLer = notificacoes.filter((n) => !n.lida).length;
  const nPorLer = porLer + (nPendencias > 0 ? 1 : 0);
  const total = notificacoes.length + (nPendencias > 0 ? 1 : 0);

  function marcarLidas() {
    if (!email) return;
    marcarTodasLidas(email);
    setNotificacoes(notificacoesDe(email));
  }

  return (
    <div className="dashboard-top-actions">
      {showSearch && (
        <form className="dashboard-search" action={searchHref} role="search">
          <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
          <input type="search" name="q" aria-label={searchLabel} placeholder={searchLabel} defaultValue={searchValue} />
        </form>
      )}

      <div className="dashboard-notifications" ref={painelRef}>
        <button
          type="button"
          className="dashboard-icon-button"
          aria-label={nPorLer > 0 ? `Notificações, ${nPorLer} por ler` : "Notificações"}
          aria-haspopup="dialog"
          aria-expanded={aberto}
          aria-controls="dashboard-notifications-panel"
          title="Notificações"
          onClick={() => setAberto((valor) => !valor)}
        >
          <i className="ph ph-bell" aria-hidden="true"></i>
          {nPorLer > 0 && <span className="dashboard-notice-dot" aria-hidden="true"></span>}
        </button>

        {aberto && (
          <div className="dashboard-notifications-panel" id="dashboard-notifications-panel" role="dialog" aria-label="Notificações">
            <div className="dashboard-notifications-head">
              <strong>Notificações</strong>
              {porLer > 0 && (
                <button type="button" onClick={marcarLidas}>
                  Marcar lidas
                </button>
              )}
            </div>

            {total === 0 ? (
              <p className="dashboard-notifications-empty">Sem notificações por agora.</p>
            ) : (
              <ul className="dashboard-notifications-list">
                {nPendencias > 0 && (
                  <li className="dashboard-notifications-item is-new">
                    <Link href={pendenciasHref} onClick={() => setAberto(false)}>
                      <i className="ph ph-chat-circle-text" aria-hidden="true"></i>
                      <span>
                        {nPendencias} {nPendencias === 1 ? "contacto à espera" : "contactos à espera"} de resposta
                        <time>Abra a lista para responder.</time>
                      </span>
                    </Link>
                  </li>
                )}
                {notificacoes.map((n) => (
                  <li key={n.id} className={`dashboard-notifications-item${n.lida ? "" : " is-new"}`}>
                    <div>
                      <i className="ph ph-bell" aria-hidden="true"></i>
                      <span>
                        {n.texto}
                        <time>
                          {new Date(n.ts).toLocaleDateString("pt-PT", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <Link
        className="dashboard-avatar dashboard-top-avatar"
        href="/conta"
        aria-label={`Abrir definições da conta de ${nome}`}
        title="Definições da conta"
      >
        {inicial}
      </Link>
    </div>
  );
}
