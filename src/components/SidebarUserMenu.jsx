"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logoutApi } from "../auth";

export default function SidebarUserMenu({ nome, tipo }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [aSair, setASair] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!aberto) return;
    const aoClicarFora = (evento) => {
      if (menuRef.current && !menuRef.current.contains(evento.target)) setAberto(false);
    };
    const aoPremirTecla = (evento) => {
      if (evento.key === "Escape") {
        setAberto(false);
        menuRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoPremirTecla);
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoPremirTecla);
    };
  }, [aberto]);

  async function sair() {
    setASair(true);
    await logoutApi();
    setAberto(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="dashboard-profile-menu-wrap" ref={menuRef}>
      <button
        type="button"
        className="dashboard-profile-menu-btn"
        aria-label="Menu da conta"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls="dashboard-profile-menu"
        onClick={() => setAberto((valor) => !valor)}
      >
        <i className="ph ph-dots-three" aria-hidden="true"></i>
      </button>

      {aberto && (
        <div className="dashboard-profile-menu" id="dashboard-profile-menu" role="menu" aria-label="Conta">
          <div className="dashboard-profile-menu-head">
            <strong>{nome}</strong>
            <span>{tipo}</span>
          </div>
          <Link
            href="/conta"
            role="menuitem"
            className="dashboard-profile-menu-item"
            onClick={() => setAberto(false)}
          >
            <i className="ph ph-gear-six" aria-hidden="true"></i> Definições
          </Link>
          <button
            type="button"
            role="menuitem"
            className="dashboard-profile-menu-item is-danger"
            onClick={sair}
            disabled={aSair}
          >
            <i className="ph ph-sign-out" aria-hidden="true"></i> {aSair ? "A sair…" : "Sair"}
          </button>
        </div>
      )}
    </div>
  );
}
