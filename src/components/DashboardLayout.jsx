import DashHeader from "./DashHeader";
import DashSidebar from "./DashSidebar";

export default function DashboardLayout({ user, profile, contadores, active = "resumo", pageTitle = "Visão geral", children, mainClassName = "", searchValue = "" }) {
  // Staff (administrador/moderador/gestor/suporte) tem sidebar própria de
  // admin — nunca a de comprador/anunciante. O papel vem de getProfile().
  const admin = Boolean(profile.is_admin || profile.is_staff);
  const anunciante = profile.is_anunciante;
  const variant = admin ? "admin-dashboard" : anunciante ? "advertiser-dashboard" : "buyer-dashboard";
  const showSearch = ["resumo", "anuncios", "favoritos"].includes(active);
  // Contadores podem vir undefined em páginas staff (ex.: /admin).
  const c = contadores || {};

  return (
    <div className="dashboard-app-shell">
      <DashSidebar
        aba={active}
        profile={profile}
        contadores={c}
        variant={variant}
      />
      <div className="dashboard-workspace">
        <DashHeader
          user={user}
          profile={profile}
          dashboardShell
          pageTitle={pageTitle}
          nNotifications={admin ? (Number(c.fila_moderacao) || 0) + (Number(c.denuncias_pendentes) || 0) : anunciante ? c.leads_novos : c.n_pedidos}
          pendenciesHref={admin ? "/admin" : anunciante ? "/anuncios/contactos" : "/pedidos"}
          searchHref={admin ? "/admin" : anunciante ? "/anuncios" : "/imoveis"}
          searchLabel={admin ? "Pesquisar no backoffice" : anunciante ? "Pesquisar anúncios" : "Pesquisar imóveis"}
          searchValue={searchValue}
          showSearch={showSearch}
          crumbRoot={admin ? "Administração" : "O meu espaço"}
        />
        <div className={`dashboard-main ${mainClassName}`}>{children}</div>
      </div>
    </div>
  );
}