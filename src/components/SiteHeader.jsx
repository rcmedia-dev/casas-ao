"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";
import { Bars3Icon } from "./icons";
import { isAuthed, readLocalUser } from "../auth";

function setExpanded(btn, open) {
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  const panel = document.getElementById("menuPanel");
  if (!panel) return;
  panel.classList.toggle("open", open);
  if (open) {
    const first = panel.querySelector("a");
    if (first) first.focus();
  }
}

export default function SiteHeader() {
  const btnRef = useRef(null);
  const pathname = usePathname();
  const [sessao, setSessao] = useState(null);

  useEffect(() => {
    setSessao(isAuthed() ? readLocalUser() : null);
  }, []);

  const NAV = [
    { href: "/", label: "Página inicial", match: (p) => p === "/" },
    { href: "/imoveis", label: "Imóveis", match: (p) => p.startsWith("/imoveis") || p.startsWith("/imovel") },
    { href: "/blog", label: "Blog", match: (p) => p.startsWith("/blog") },
    { href: "/contacto", label: "Contacto", match: (p) => p.startsWith("/contacto") },
  ];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && btnRef.current?.getAttribute("aria-expanded") === "true") {
        setExpanded(btnRef.current, false);
        btnRef.current.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const toggle = () => {
    const btn = btnRef.current;
    if (btn) setExpanded(btn, btn.getAttribute("aria-expanded") !== "true");
  };

  return (
    <header className="site">
      <div className="container nav">
        <a href="/" className="logo" aria-label="casas.ao — início">
          casas<span>.ao</span>
          <span className="dot" aria-hidden="true"></span>
        </a>
        <nav className="nav-links" aria-label="Navegação principal">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={item.match(pathname ?? "") ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="nav-cta">
          <Button asChild className="btn-primary">
            <a href={sessao ? "/anunciar" : "/entrar"}>{sessao ? "Anunciar" : "Anunciar imóvel"}</a>
          </Button>
          {sessao ? (
            <a href="/dashboard" className="btn nav-dash" title={`Olá, ${sessao.nome || "utilizador"}`} aria-label="Ir para o dashboard">
              Ir para o dashboard
            </a>
          ) : (
            <Button asChild variant="ghost" className="btn-ghost">
              <a href="/entrar">Entrar</a>
            </Button>
          )}
          <Button
            ref={btnRef}
            variant="ghost"
            size="icon"
            className="burger"
            id="menuBtn"
            type="button"
            aria-expanded="false"
            aria-controls="menuPanel"
            aria-label="Abrir menu"
            onClick={toggle}
          >
            <Bars3Icon style={{ width: 22, height: 22 }} />
          </Button>
        </div>
      </div>
      <div className="mobile-menu" id="menuPanel">
        {NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={item.match(pathname ?? "") ? "page" : undefined}
          >
            {item.label}
          </a>
        ))}
        {sessao ? <a href="/dashboard">Painel</a> : <a href="/entrar">Entrar</a>}
        <a href={sessao ? "/anunciar" : "/entrar"}>Anunciar imóvel</a>
      </div>
    </header>
  );
}
