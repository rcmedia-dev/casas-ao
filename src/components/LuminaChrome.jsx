"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function LuminaNavbar() {
  const pathname = usePathname() ?? "/";

  const rotaAtiva = (href) =>
    href === pathname || (href !== "/" && pathname.startsWith(href + "/"));

  return (
    <nav className="l-navbar">
      <div className="l-nav-inner">
        <Link href="/" className="l-logo"><i className="ph-fill ph-compass"></i> Casas<span>.ao</span></Link>
        <ul className="l-nav-links">
          <li><Link href="/" className={rotaAtiva("/") ? "l-link-on" : undefined}>Início</Link></li>
          <li><Link href="/imoveis" className={rotaAtiva("/imoveis") ? "l-link-on" : undefined}>Imóveis</Link></li>
          <li><Link href="/agencias" className={rotaAtiva("/agencias") ? "l-link-on" : undefined}>Agências</Link></li>
          <li><Link href="/blog" className={rotaAtiva("/blog") ? "l-link-on" : undefined}>Blog</Link></li>
          <li><Link href="/sobre" className={rotaAtiva("/sobre") ? "l-link-on" : undefined}>Sobre Nós</Link></li>
        </ul>
        <div className="l-nav-actions">
          <Link href="/anunciar" className="l-btn l-btn-outline" style={{ padding: "10px 18px", fontSize: 13 }}>Publicar Imóvel</Link>
          <Link href="/entrar" className="l-btn l-btn-secondary" style={{ padding: "10px 18px", fontSize: 13 }}>Entrar <i className="ph ph-sign-in"></i></Link>
        </div>
      </div>
    </nav>
  );
}

export function LuminaFooter() {
  const [email, setEmail] = useState("");
  const [subscreveu, setSubscreveu] = useState(false);

  const subscrever = (e) => {
    e.preventDefault();
    if (email.includes("@")) setSubscreveu(true);
  };

  return (
    <footer className="l-footer">
      <div className="l-footer-grid">
        <div>
          <Link href="/" className="l-footer-logo"><i className="ph-fill ph-compass"></i> Casas<span>.ao</span></Link>
          <p style={{ marginBottom: 25 }}>A tua plataforma de confiança para encontrares o imóvel dos teus sonhos em Angola. Transparência e segurança em cada passo.</p>
          <div className="l-social-links">
            <a href="#" aria-label="Facebook"><i className="ph ph-facebook-logo"></i></a>
            <a href="#" aria-label="Instagram"><i className="ph ph-instagram-logo"></i></a>
            <a href="#" aria-label="LinkedIn"><i className="ph ph-linkedin-logo"></i></a>
            <a href="#" aria-label="WhatsApp"><i className="ph ph-whatsapp-logo"></i></a>
          </div>
        </div>
        <div>
          <h4>Navegação</h4>
          <ul>
            <li><Link href="/">Início</Link></li>
            <li><Link href="/imoveis">Comprar Imóveis</Link></li>
            <li><Link href="/imoveis">Arrendar Imóveis</Link></li>
            <li><Link href="/agencias">Agências</Link></li>
            <li><Link href="/anunciar">Anunciar Propriedade</Link></li>
            <li><Link href="/blog">Blog</Link></li>
          </ul>
        </div>
        <div>
          <h4>Suporte</h4>
          <ul>
            <li><a href="#">Centro de Ajuda</a></li>
            <li><a href="#">Política de Privacidade</a></li>
            <li><a href="#">Termos e Condições</a></li>
            <li><a href="mailto:info@casas.ao">Contacto</a></li>
          </ul>
        </div>
        <div className="l-newsletter-box">
          <h4 style={{ marginBottom: 15, fontSize: 18 }}><i className="ph ph-envelope-simple"></i> Receba Novidades</h4>
          <p style={{ fontSize: 13, marginBottom: 20 }}>Subscreve a nossa newsletter para receber as melhores oportunidades diretamente no teu e-mail.</p>
          {subscreveu ? (
            <p className="l-newsletter-ok">Subscrição feita! Em breve receberás as melhores oportunidades.</p>
          ) : (
            <form onSubmit={subscrever}>
              <input type="email" required placeholder="O teu endereço de e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit" className="l-btn l-btn-primary" style={{ width: "100%" }}>Subscrever Agora</button>
            </form>
          )}
        </div>
      </div>
      <div className="l-footer-bottom">
        <p>© 2026 Casas.ao. Todos os direitos reservados.</p>
        <p><a href="mailto:info@casas.ao" style={{ color: "inherit", textDecoration: "none" }}>info@casas.ao</a> &nbsp;|&nbsp; +244 923 000 000</p>
      </div>
    </footer>
  );
}
