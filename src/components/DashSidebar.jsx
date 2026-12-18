import Link from "next/link";
import { tornarAnunciante } from "../../app/actions";
import SidebarUserMenu from "./SidebarUserMenu";

export default function DashSidebar({ aba, profile, contadores = {}, variant }) {
  const { n_favoritos = 0, n_pedidos = 0, leads_novos = 0 } = contadores;
  // Staff usa SEMPRE a variante admin, mesmo se o tipo for comprador/anunciante.
  const isAdmin = variant === "admin-dashboard" || profile.is_admin || profile.is_staff;
  const dashboardShell = variant === "buyer-dashboard" || variant === "advertiser-dashboard" || variant === "admin-dashboard";
  const nome = profile.nome || profile.username || "Utilizador";
  const iniciais = nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
  const papel = profile.papel || "";
  const dashboardLinks = isAdmin
    ? [
        { href: "/admin", label: "Backoffice", icon: "ph-shield-check", active: aba === "admin" || aba === "resumo", section: "Administração" },
        ...(papel === "administrador" || papel === "moderador"
          ? [{ href: "/admin#moderacao", label: "Moderação de imóveis", icon: "ph-gavel", active: aba === "moderacao", count: contadores.fila_moderacao, section: "Administração" }]
          : []),
        ...(papel === "administrador" || papel === "moderador"
          ? [{ href: "/admin#denuncias", label: "Denúncias", icon: "ph-flag", active: aba === "denuncias", count: contadores.denuncias_pendentes, section: "Administração" }]
          : []),
        ...(papel === "administrador"
          ? [{ href: "/admin#utilizadores", label: "Utilizadores", icon: "ph-users-three", active: aba === "utilizadores", section: "Administração" }]
          : []),
      ]
    : profile.is_anunciante
    ? [
        { href: "/dashboard", label: "Visão geral", icon: "ph-squares-four", active: aba === "resumo" },
        { href: "/anuncios", label: "Os meus anúncios", icon: "ph-buildings", active: aba === "anuncios", count: contadores.n_anuncios },
        { href: "/anuncios/contactos", label: "Contactos", icon: "ph-chat-circle-text", active: aba === "contactos", count: leads_novos },
        { href: "/anuncios/estatisticas", label: "Estatísticas", icon: "ph-chart-bar", active: aba === "estatisticas" },
      ]
    : [
        { href: "/dashboard", label: "Visão geral", icon: "ph-squares-four", active: aba === "resumo" },
        { href: "/favoritos", label: "Favoritos", icon: "ph-heart", active: aba === "favoritos", count: n_favoritos },
        { href: "/pedidos", label: "Pedidos", icon: "ph-chat-circle-text", active: aba === "pedidos", count: n_pedidos },
        { href: "/visitas", label: "Visitas", icon: "ph-calendar-blank", active: aba === "visitas" },
        { href: "/pesquisas", label: "Pesquisas guardadas", icon: "ph-magnifying-glass", active: aba === "pesquisas" },
        { href: "/conta", label: "Definições", icon: "ph-gear-six", active: aba === "conta" },
      ];

  if (dashboardShell) {
    const mobileLinks = isAdmin
      ? [
          { href: "/admin", label: "Backoffice", icon: "ph-shield-check", active: aba === "admin" || aba === "resumo" },
          ...(papel === "administrador" || papel === "moderador"
            ? [{ href: "/admin#moderacao", label: "Moderação", icon: "ph-gavel", active: aba === "moderacao", count: contadores.fila_moderacao }]
            : []),
          ...(papel === "administrador" || papel === "moderador"
            ? [{ href: "/admin#denuncias", label: "Denúncias", icon: "ph-flag", active: aba === "denuncias", count: contadores.denuncias_pendentes }]
            : []),
          ...(papel === "administrador"
            ? [{ href: "/admin#utilizadores", label: "Utilizadores", icon: "ph-users-three", active: aba === "utilizadores" }]
            : []),
          { href: "/dashboard", label: "Painel", icon: "ph-squares-four", active: aba === "dashboard" },
        ]
      : profile.is_anunciante
      ? [
          { href: "/dashboard", label: "Início", icon: "ph-squares-four", active: aba === "resumo" },
          { href: "/anuncios", label: "Anúncios", icon: "ph-buildings", active: aba === "anuncios", count: contadores.n_anuncios },
          { href: "/anuncios/contactos", label: "Contactos", icon: "ph-chat-circle-text", active: aba === "contactos", count: leads_novos },
          { href: "/anuncios/estatisticas", label: "Estatísticas", icon: "ph-chart-bar", active: aba === "estatisticas" },
        ]
      : [
          { href: "/dashboard", label: "Início", icon: "ph-squares-four", active: aba === "resumo" },
          { href: "/favoritos", label: "Favoritos", icon: "ph-heart", active: aba === "favoritos", count: n_favoritos },
          { href: "/pedidos", label: "Pedidos", icon: "ph-chat-circle-text", active: aba === "pedidos", count: n_pedidos },
          { href: "/visitas", label: "Visitas", icon: "ph-calendar-blank", active: aba === "visitas" },
          { href: "/pesquisas", label: "Pesquisas", icon: "ph-magnifying-glass", active: aba === "pesquisas" },
          { href: "/conta", label: "Conta", icon: "ph-user-circle", active: aba === "conta" },
        ];

    return (
      <>
        <aside className="dashboard-sidebar" aria-label="Navegação principal">
          <Link className="dashboard-brand" href={isAdmin ? "/admin" : "/dashboard"} aria-label="casas.ao início">
            <span className="dashboard-brand-mark"><i className="ph ph-house-line" aria-hidden="true"></i></span>
            <span>casas<span>.ao</span></span>
          </Link>
          <div className="dashboard-sidebar-scroll">
            <p className="dashboard-side-label">{isAdmin ? "Administração" : "O meu espaço"}</p>
            <nav className="dashboard-nav" aria-label={isAdmin ? "Administração" : "O meu espaço"}>
              {dashboardLinks.map((item) => (
                <Link key={item.href} href={item.href} className={item.active ? "active" : ""} aria-current={item.active ? "page" : undefined}>
                  <i className={`ph ${item.icon}`} aria-hidden="true"></i>{item.label}
                  {item.count > 0 && <span className="dashboard-nav-count">{item.count}</span>}
                </Link>
              ))}
              {!isAdmin && profile.is_anunciante && (
                <Link href="/conta" className={aba === "conta" ? "active" : ""} aria-current={aba === "conta" ? "page" : undefined}>
                  <i className="ph ph-gear-six" aria-hidden="true"></i>Definições
                </Link>
              )}
            </nav>
            {isAdmin ? (
              <>
                <p className="dashboard-side-label">Plataforma</p>
                <nav className="dashboard-nav" aria-label="Plataforma">
                  <Link href="/imoveis"><i className="ph ph-buildings" aria-hidden="true"></i>Ver site público</Link>
                  <Link href="/dashboard"><i className="ph ph-squares-four" aria-hidden="true"></i>Meu painel pessoal</Link>
                  <Link href="/conta"><i className="ph ph-gear-six" aria-hidden="true"></i>Definições da conta</Link>
                </nav>
              </>
            ) : (
            <>
            <p className="dashboard-side-label">Descobrir</p>
            <nav className="dashboard-nav" aria-label="Descobrir">
              {profile.is_anunciante ? (
                <>
                  <Link href="/imoveis"><i className="ph ph-compass" aria-hidden="true"></i>Explorar imóveis</Link>
                  <Link href="/planos"><i className="ph ph-briefcase" aria-hidden="true"></i>Planos e destaque</Link>
                </>
              ) : (
                <>
                  <Link href="/imoveis"><i className="ph ph-buildings" aria-hidden="true"></i>Explorar imóveis</Link>
                  <Link href="/faq"><i className="ph ph-question" aria-hidden="true"></i>Ajuda e suporte</Link>
                </>
              )}
            </nav>
            {!profile.is_anunciante && (
              <div className="dashboard-anunciante-card">
                <i className="ph ph-briefcase" aria-hidden="true"></i>
                <strong>Tem imóveis?</strong>
                <p>Torne-se anunciante e publique gratuitamente.</p>
                <form action={tornarAnunciante}>
                  <button type="submit">Tornar-me anunciante</button>
                </form>
              </div>
            )}
            <Link className="dashboard-help-link" href={profile.is_anunciante ? "/planos" : "/imoveis"}>
              <i className="ph ph-sparkle" aria-hidden="true"></i>
              <span>{profile.is_anunciante ? <>Dê mais visibilidade aos seus imóveis<br /><strong>Conhecer os planos</strong></> : <>Encontre o seu próximo lar<br /><strong>Explorar recomendações</strong></>}</span>
            </Link>
            </>
            )}
          </div>
          <div className="dashboard-profile">
            <span className="dashboard-avatar" aria-hidden="true">{iniciais}</span>
            <span className="dashboard-profile-name"><strong>{nome}</strong><span>{profile.get_tipo_display}</span></span>
            <SidebarUserMenu nome={nome} tipo={profile.get_tipo_display} />
          </div>
        </aside>
        <nav className="dashboard-mobile-nav" aria-label="Navegação móvel">
          {mobileLinks.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className={item.active ? "active" : ""}>
              <span className="dashboard-mobile-icon"><i className={`ph ${item.icon}`} aria-hidden="true"></i>{item.count > 0 && <span>{item.count}</span>}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </>
    );
  }

  const navClass = (active) =>
    dashboardShell
      ? `flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold transition ${
          active ? "bg-primary text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
        }`
      : `nav-item ${active ? "nav-item-active" : ""}`;

  return (
    <>
      <aside className="hidden lg:block">
        <div
          className={`sticky top-[88px] rounded-md p-3 ${
            dashboardShell ? "bg-primary-dark text-white" : "border border-line bg-white/60"
          }`}
        >
          <p className={`mb-2 px-3 text-[11px] font-bold uppercase tracking-widest ${dashboardShell ? "text-white/70" : "text-muted"}`}>
            {isAdmin ? "Administração" : profile.is_anunciante ? "Anunciante" : "Comprador / Arrendador"}
          </p>

          <nav className="space-y-1">
            {isAdmin ? (
              <>
                <Link href="/admin" className={navClass(aba === "admin" || aba === "resumo")}>
                  <i className="ph ph-shield-check text-lg"></i> Backoffice
                </Link>
                {(papel === "administrador" || papel === "moderador") && (
                  <Link href="/admin#moderacao" className={navClass(aba === "moderacao")}>
                    <i className="ph ph-gavel text-lg"></i> Moderação de imóveis
                  </Link>
                )}
                {(papel === "administrador" || papel === "moderador") && (
                  <Link href="/admin#denuncias" className={navClass(aba === "denuncias")}>
                    <i className="ph ph-flag text-lg"></i> Denúncias
                  </Link>
                )}
                {papel === "administrador" && (
                  <Link href="/admin#utilizadores" className={navClass(aba === "utilizadores")}>
                    <i className="ph ph-users-three text-lg"></i> Utilizadores
                  </Link>
                )}
              </>
            ) : profile.is_anunciante ? (
              <>
                <Link href="/dashboard" className={navClass(aba === "resumo")}>
                  <i className="ph ph-squares-four text-lg"></i> Resumo
                </Link>
                <Link href="/anuncios" className={navClass(aba === "anuncios")}>
                  <i className="ph ph-buildings text-lg"></i> Os meus anúncios
                </Link>
                <Link
                  href="/anuncios/contactos"
                  className={navClass(aba === "contactos")}
                >
                  <i className="ph ph-chats-circle text-lg"></i> Contactos recebidos
                  {leads_novos > 0 && (
                    <span className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-bold ${dashboardShell ? "bg-white/15 text-white" : "bg-accent text-ink"}`}>
                      {leads_novos}
                    </span>
                  )}
                </Link>
                <Link
                  href="/anuncios/estatisticas"
                  className={navClass(aba === "estatisticas")}
                >
                  <i className="ph ph-chart-bar text-lg"></i> Estatísticas
                </Link>
              </>
            ) : (
              <>
                <Link href="/dashboard" className={navClass(aba === "resumo")}>
                  <i className="ph ph-squares-four text-lg"></i> Resumo
                </Link>
                <Link href="/favoritos" className={navClass(aba === "favoritos")}>
                  <i className="ph ph-heart text-lg"></i> Favoritos
                  {n_favoritos > 0 && (
                    <span className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-bold ${dashboardShell ? "bg-white/15 text-white" : "bg-primary/10 text-primary"}`}>
                      {n_favoritos}
                    </span>
                  )}
                </Link>
                <Link href="/pedidos" className={navClass(aba === "pedidos")}>
                  <i className="ph ph-paper-plane-tilt text-lg"></i> Os meus pedidos
                  {n_pedidos > 0 && (
                    <span className={`ml-auto rounded-md px-2 py-0.5 text-[11px] font-bold ${dashboardShell ? "bg-white/15 text-white" : "bg-primary/10 text-primary"}`}>
                      {n_pedidos}
                    </span>
                  )}
                </Link>
              </>
            )}
            <Link href="/conta" className={navClass(aba === "conta")}>
              <i className="ph ph-gear-six text-lg"></i> Definições
            </Link>

            {!isAdmin && !profile.is_anunciante && (
              <div className={`!mt-6 border-t pt-4 ${dashboardShell ? "border-white/20" : "border-line"}`}>
                <div className={`rounded-md p-4 ${dashboardShell ? "border border-white/15 bg-white/10 text-white" : "bg-gradient-to-br from-accent to-orange text-white"}`}>
                  <i className="ph ph-briefcase text-2xl" aria-hidden="true"></i>
                  <p className="font-bold text-sm mt-1.5">Tem imóveis?</p>
                  <p className="text-[12px] opacity-90 mt-1">Torne-se anunciante e publique gratuitamente.</p>
                  <form action={tornarAnunciante}>
                    <button
                      type="submit"
                      className={`mt-3 w-full rounded-md py-2 text-xs font-bold transition ${dashboardShell ? "bg-white text-primary-dark hover:bg-body" : "bg-white/95 text-ink hover:bg-white"}`}
                    >
                      Tornar-me anunciante
                    </button>
                  </form>
                </div>
              </div>
            )}
          </nav>
        </div>
      </aside>

      {dashboardShell ? (
        <nav
          aria-label="Navegação do painel"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white/95 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
        >
          {(profile.is_anunciante
            ? [
                { href: "/dashboard", label: "Início", icon: "ph-squares-four", active: aba === "resumo" },
                { href: "/anuncios", label: "Anúncios", icon: "ph-buildings", active: aba === "anuncios", count: contadores.n_anuncios },
                { href: "/anuncios/contactos", label: "Contactos", icon: "ph-chat-circle-text", active: aba === "contactos", count: leads_novos },
                { href: "/anuncios/estatisticas", label: "Estatísticas", icon: "ph-chart-bar", active: aba === "estatisticas" },
              ]
            : [
                { href: "/dashboard", label: "Início", icon: "ph-squares-four", active: aba === "resumo" },
                { href: "/favoritos", label: "Favoritos", icon: "ph-heart", active: aba === "favoritos", count: n_favoritos },
                { href: "/pedidos", label: "Pedidos", icon: "ph-paper-plane-tilt", active: aba === "pedidos", count: n_pedidos },
                { href: "/conta", label: "Conta", icon: "ph-user-circle", active: aba === "conta" },
              ]
          ).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md px-1 text-[11px] font-semibold ${
                item.active ? "text-primary" : "text-muted"
              }`}
            >
              <span className="relative">
                <i className={`ph ${item.icon} text-xl`} aria-hidden="true"></i>
                {item.count > 0 && <span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-primary px-1 text-center text-[9px] leading-4 text-white">{item.count}</span>}
              </span>
              {item.label}
            </Link>
          ))}
        </nav>
      ) : (
      <div className="lg:hidden flex gap-2 overflow-x-auto pb-1 mb-2">
        {profile.is_anunciante ? (
          <>
            <Link href="/dashboard" className={`chip whitespace-nowrap ${aba === "resumo" ? "chip-active" : ""}`}>
              Resumo
            </Link>
            <Link href="/anuncios" className={`chip whitespace-nowrap ${aba === "anuncios" ? "chip-active" : ""}`}>
              Anúncios
            </Link>
            <Link
              href="/anuncios/contactos"
              className={`chip whitespace-nowrap ${aba === "contactos" ? "chip-active" : ""}`}
            >
              Contactos {leads_novos > 0 ? `(${leads_novos})` : ""}
            </Link>
            <Link
              href="/anuncios/estatisticas"
              className={`chip whitespace-nowrap ${aba === "estatisticas" ? "chip-active" : ""}`}
            >
              Estatísticas
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard" className={`chip whitespace-nowrap ${aba === "resumo" ? "chip-active" : ""}`}>
              Resumo
            </Link>
            <Link href="/favoritos" className={`chip whitespace-nowrap ${aba === "favoritos" ? "chip-active" : ""}`}>
              Favoritos {n_favoritos > 0 ? `(${n_favoritos})` : ""}
            </Link>
            <Link href="/pedidos" className={`chip whitespace-nowrap ${aba === "pedidos" ? "chip-active" : ""}`}>
              Pedidos {n_pedidos > 0 ? `(${n_pedidos})` : ""}
            </Link>
          </>
        )}
        <Link href="/conta" className={`chip whitespace-nowrap ${aba === "conta" ? "chip-active" : ""}`}>
          Definições
        </Link>
      </div>
      )}
    </>
  );
}
