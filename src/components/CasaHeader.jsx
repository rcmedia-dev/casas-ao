"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { readLocalUser, logoutApi, syncSession } from "../auth";
import { truncatechars } from "../lib/texto";
import Brand from "./Brand";

export default function CasaHeader() {
  const pathname = usePathname() || "";
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setUser(readLocalUser());
    syncSession().then((u) => {
      if (u) setUser(u);
    });
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logoutApi();
    setUser(null);
    setUserMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const isImoveis = pathname.startsWith("/imoveis") || pathname.startsWith("/imovel");
  const isImobiliarias = pathname.startsWith("/imobiliarias") || pathname.startsWith("/imobiliaria");
  const isAgentes = pathname.startsWith("/agentes") || pathname.startsWith("/agente");
  const isContacto = pathname.startsWith("/contacto");
  const isBlog = pathname.startsWith("/blog");

  const isDashboardRoute = ["/dashboard", "/favoritos", "/pedidos", "/conta", "/anuncios", "/anunciar"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  ) || pathname.startsWith("/anuncio/");

  if (isDashboardRoute) return null;

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-line transition-shadow ${
          scrolled ? "shadow-[0_10px_30px_-20px_rgba(15,23,42,.35)]" : ""
        }`}
      >
        <div className="max-w-page mx-auto px-6 flex items-center justify-between h-[72px]">
          {/* LOGO */}
          <Brand />

          {/* DESKTOP NAV */}
          <nav className="hidden lg:flex items-center gap-7">
            <div className="relative group">
              <Link
                href="/imoveis"
                className={`relative inline-flex items-center gap-1 font-medium text-[15px] transition ${
                  isImoveis ? "text-primary font-semibold" : "opacity-85 hover:text-primary"
                }`}
              >
                Imóveis <i className="ph ph-caret-down text-xs"></i>
              </Link>
              <div className="absolute left-0 top-full pt-2 opacity-0 invisible translate-y-1.5 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition z-[60]">
                <div className="bg-white border border-line rounded-md shadow-cardlg p-1.5 min-w-[210px]">
                  <Link
                    href="/imoveis?tipo=todos"
                    className="block px-3.5 py-2.5 rounded-md text-sm opacity-85 hover:bg-body hover:text-primary transition"
                  >
                    Todos os imóveis
                  </Link>
                  <Link
                    href="/imoveis?tipo=comprar"
                    className="block px-3.5 py-2.5 rounded-md text-sm opacity-85 hover:bg-body hover:text-primary transition"
                  >
                    Para comprar
                  </Link>
                  <Link
                    href="/imoveis?tipo=arrendar"
                    className="block px-3.5 py-2.5 rounded-md text-sm opacity-85 hover:bg-body hover:text-primary transition"
                  >
                    Para arrendar
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/imobiliarias"
              className={`relative font-medium text-[15px] transition ${
                isImobiliarias ? "text-primary font-semibold" : "opacity-85 hover:text-primary"
              }`}
            >
              Imobiliárias
            </Link>

            <Link
              href="/agentes"
              className={`relative font-medium text-[15px] transition ${
                isAgentes ? "text-primary font-semibold" : "opacity-85 hover:text-primary"
              }`}
            >
              Agentes
            </Link>

            <Link
              href="/contacto"
              className={`relative font-medium text-[15px] transition ${
                isContacto ? "text-primary font-semibold" : "opacity-85 hover:text-primary"
              }`}
            >
              Contactos
            </Link>

            <Link
              href="/blog"
              className={`relative font-medium text-[15px] transition ${
                isBlog ? "text-primary font-semibold" : "opacity-85 hover:text-primary"
              }`}
            >
              Blog
            </Link>
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="flex items-center gap-3">
            <Link href="/anunciar" className="btn btn-primary hidden lg:inline-flex">
              <i className="ph ph-plus"></i> Anunciar imóvel
            </Link>

            {user ? (
              <div className="relative hidden md:block" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-md border border-line bg-white hover:border-primary hover:text-primary transition cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-primary text-white grid place-items-center text-sm font-bold">
                    {(user.username || "U")[0].toUpperCase()}
                  </span>
                  <span className="text-sm font-semibold">
                    {truncatechars(user.nome || user.username, 16)}
                  </span>
                  <i className={`ph ph-caret-down text-xs text-muted transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}></i>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-line rounded-[6px] shadow-cardlg p-1.5 overflow-hidden z-[70]">
                    <div className="px-3 py-2.5 border-b border-line mb-1.5">
                      <p className="text-[12px] text-muted">Sessão iniciada como</p>
                      <p className="text-sm font-semibold truncate">{user.username}</p>
                    </div>
                    <Link
                      href="/dashboard"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-sm opacity-85 hover:bg-body hover:text-primary transition"
                    >
                      <i className="ph ph-squares-four text-lg"></i> Dashboard
                    </Link>
                    <Link
                      href="/conta"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-sm opacity-85 hover:bg-body hover:text-primary transition"
                    >
                      <i className="ph ph-gear-six text-lg"></i> Definições
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-md text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
                    >
                      <i className="ph ph-sign-out text-lg"></i> Sair
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/entrar" className="btn btn-ghost hidden md:inline-flex">
                <i className="ph ph-sign-in"></i> Entrar
              </Link>
            )}

            {/* HAMBURGER BTN */}
            <button
              type="button"
              className="lg:hidden w-10 h-10 grid place-items-center rounded-md border border-line text-2xl hover:border-primary hover:text-primary transition cursor-pointer"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
            >
              <i className="ph ph-list"></i>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[80]">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <div className="absolute top-0 right-0 bottom-0 w-[300px] max-w-[85vw] bg-white flex flex-col">
            <div className="flex items-center justify-between px-5 h-[72px] border-b border-line">
              <span className="font-extrabold text-lg">Menu</span>
              <button
                type="button"
                className="w-10 h-10 grid place-items-center rounded-md text-2xl hover:bg-body transition cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
              >
                <i className="ph ph-x"></i>
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4">
              <Link
                href="/imoveis"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-3.5 rounded-md font-medium text-[15px] hover:bg-body hover:text-primary transition border-b border-line"
              >
                Imóveis <i className="ph ph-caret-right text-xs text-muted"></i>
              </Link>
              <Link
                href="/imobiliarias"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3.5 rounded-md font-medium text-[15px] hover:bg-body hover:text-primary transition border-b border-line"
              >
                Imobiliárias
              </Link>
              <Link
                href="/agentes"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3.5 rounded-md font-medium text-[15px] hover:bg-body hover:text-primary transition border-b border-line"
              >
                Agentes
              </Link>
              <Link
                href="/contacto"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3.5 rounded-md font-medium text-[15px] hover:bg-body hover:text-primary transition border-b border-line"
              >
                Contactos
              </Link>
              <Link
                href="/blog"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3.5 rounded-md font-medium text-[15px] hover:bg-body hover:text-primary transition"
              >
                Blog
              </Link>

              <div className="mt-5 pt-5 border-t border-line">
                {user ? (
                  <>
                    <p className="text-[12px] text-muted px-3 mb-2">Sessão iniciada como</p>
                    <p className="text-sm font-semibold px-3 mb-3 truncate">{user.username}</p>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-3 rounded-md text-sm hover:bg-body hover:text-primary transition"
                    >
                      <i className="ph ph-squares-four text-lg"></i> Dashboard
                    </Link>
                    <Link
                      href="/conta"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-3 rounded-md text-sm hover:bg-body hover:text-primary transition"
                    >
                      <i className="ph ph-gear-six text-lg"></i> Definições
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-3 rounded-md text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
                    >
                      <i className="ph ph-sign-out text-lg"></i> Sair
                    </button>
                  </>
                ) : (
                  <Link
                    href="/entrar"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-3 rounded-md text-sm hover:bg-body hover:text-primary transition"
                  >
                    <i className="ph ph-sign-in text-lg"></i> Entrar
                  </Link>
                )}
              </div>
            </nav>
            <div className="p-5 border-t border-line">
              <Link
                href="/anunciar"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-primary btn-block"
              >
                <i className="ph ph-plus"></i> Anunciar imóvel
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
