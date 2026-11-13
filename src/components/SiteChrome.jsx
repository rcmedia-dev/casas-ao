/* Chrome condicional: auth (/entrar, /criar-conta, /dashboard) fica sem faixa, header, footer ou cookies */
"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CookieConsent from "./CookieConsent";

const SEM_CHROME = ["/", "/entrar", "/criar-conta", "/dashboard", "/app", "/blog", "/imoveis", "/imovel", "/agencias", "/sobre"];

function AnnounceBar() {
  const [closed, setClosed] = useState(true);
  useEffect(() => {
    setClosed(window.localStorage.getItem("casas-announce") === "off");
  }, []);
  if (closed) return null;
  const close = () => {
    setClosed(true);
    window.localStorage.setItem("casas-announce", "off");
  };
  return (
    <div className="announce" role="status">
      <span>
        <strong>Casas novas todas as semanas.</strong>{" "}
        A tua próxima casa pode chegar aqui amanhã — descobre primeiro.
      </span>{" "}
      <a href="/app">Ver as estreias desta semana →</a>
      <button type="button" className="announce-x" aria-label="Fechar aviso" onClick={close}>✕</button>
    </div>
  );
}

export default function SiteChrome({ children }) {
  const pathname = usePathname() ?? "";
  const isAuth = SEM_CHROME.some((r) => pathname === r || pathname.startsWith(r + "/"));
  return (
    <>
      {!isAuth && <AnnounceBar />}
      {!isAuth && <SiteHeader />}
      <main id="conteudo">{children}</main>
      {!isAuth && <SiteFooter />}
      {!isAuth && <CookieConsent />}
    </>
  );
}

