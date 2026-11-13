"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";

export default function CasaFooter() {
  const pathname = usePathname() || "";
  const isDashboardRoute = ["/dashboard", "/favoritos", "/pedidos", "/conta", "/anuncios", "/anunciar"].some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  ) || pathname.startsWith("/anuncio/");
  const [email, setEmail] = useState("");
  const [subscrito, setSubscrito] = useState(false);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email) return;
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubscrito(true);
        setEmail("");
      }
    } catch {}
  };

  if (isDashboardRoute) return null;

  return (
    <footer className="bg-footer text-slate-300 pt-[72px] pb-[30px]">
      <div className="max-w-page mx-auto px-6">
        {/* NEWSLETTER */}
        <div className="flex flex-wrap items-center justify-between gap-6 pb-10 mb-10 border-b border-white/10">
          <div>
            <h4 className="text-white text-lg font-extrabold">Receba os melhores imóveis por email</h4>
            <p className="text-sm opacity-75 mt-1">Uma newsletter semanal, sem spam. Cancelável a qualquer momento.</p>
          </div>
          {subscrito ? (
            <div className="text-center">
              <p className="text-primary font-semibold inline-flex items-center gap-2">
                <i className="ph ph-check-circle text-lg"></i> Subscrito! Obrigado por se juntar à newsletter.
              </p>
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="flex gap-2 min-w-[340px] max-w-[440px] flex-1 justify-end">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="o.seu@email.com"
                required
                className="flex-1 min-w-[200px] px-4 py-3 rounded-md text-sm outline-none bg-white/10 border border-white/15 text-white placeholder:text-slate-400 focus:border-accent"
              />
              <button className="btn btn-accent text-ink" type="submit">Subscrever</button>
            </form>
          )}
        </div>

        {/* LINKS */}
        <div className="grid md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-12 mb-12">
          <div>
            <div className="mb-3">
              <Brand light />
            </div>
            <p className="text-sm opacity-75 max-w-[300px]">
              Plataforma imobiliária que liga pessoas a casas em Angola. Compra, venda e arrendamento simplificados.
            </p>
          </div>

          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wide mb-4">Imóveis</h4>
            <Link href="/imoveis?tipo=comprar" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Para comprar</Link>
            <Link href="/imoveis?tipo=arrendar" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Para arrendar</Link>
            <Link href="/imoveis" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Todos os imóveis</Link>
            <Link href="/anunciar" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Anunciar imóvel</Link>
          </div>

          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wide mb-4">Empresa</h4>
            <Link href="/imobiliarias" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Imobiliárias</Link>
            <Link href="/agentes" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Agentes</Link>
            <Link href="/blog" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Blog</Link>
          </div>

          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wide mb-4">Suporte</h4>
            <Link href="/faq" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">FAQ</Link>
            <Link href="/termos" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Termos</Link>
            <Link href="/privacidade" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Privacidade</Link>
            <Link href="/entrar" className="block text-sm py-1.5 opacity-80 hover:opacity-100 hover:text-white transition">Entrar</Link>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-slate-800 pt-6 flex justify-between flex-wrap gap-3 text-[13px] opacity-60">
          <span>© 2026 Casas.ao. Todos os direitos reservados.</span>
          <span className="inline-flex items-center gap-1">Feito com <i className="ph ph-house text-xs"></i> em Luanda</span>
        </div>
      </div>
    </footer>
  );
}
