import DashHeader from "./DashHeader";
import DashSidebar from "./DashSidebar";

export default function DashboardLayout({ user, profile, contadores, active = "resumo", pageTitle = "Visão geral", children, mainClassName = "", searchValue = "" }) {
  const anunciante = profile.is_anunciante;
  const showSearch = ["resumo", "anuncios", "favoritos"].includes(active);

  return (
    <div className="dashboard-app-shell">
      <DashSidebar
        aba={active}
        profile={profile}
        contadores={contadores}
        variant={anunciante ? "advertiser-dashboard" : "buyer-dashboard"}
      />
      <div className="dashboard-workspace">
        <DashHeader
          user={user}
          profile={profile}
          dashboardShell
          pageTitle={pageTitle}
          nNotifications={anunciante ? contadores.leads_novos : contadores.n_pedidos}
          pendenciesHref={anunciante ? "/anuncios/contactos" : "/pedidos"}
          searchHref={anunciante ? "/anuncios" : "/imoveis"}
          searchLabel={anunciante ? "Pesquisar anúncios" : "Pesquisar imóveis"}
          searchValue={searchValue}
          showSearch={showSearch}
        />
        <div className={`dashboard-main ${mainClassName}`}>{children}</div>
      </div>
    </div>
  );
}