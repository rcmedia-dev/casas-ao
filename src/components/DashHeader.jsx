import Link from "next/link";
import DashboardTopActions from "./DashboardTopActions";

export default function DashHeader({
  user,
  profile,
  nAnuncios,
  cta = false,
  ctaHref = "/anuncios",
  ctaLabel = "Anunciar imóvel",
  titulo,
  dashboardShell = false,
  pageTitle = "Visão geral",
  nNotifications = 0,
  pendenciesHref = "/pedidos",
  searchHref = "/imoveis",
  searchLabel = "Pesquisar imóveis",
  searchValue = "",
  showSearch = true,
  crumbRoot = "O meu espaço",
}) {
  const nome = user.nome || user.username;
  const inicial = nome.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase();
  return (
    <div className={dashboardShell ? "dashboard-topbar" : "mb-6 flex flex-wrap items-center justify-between gap-4"}>
      {dashboardShell ? (
        <>
          <Link className="dashboard-mobile-brand" href={profile.is_admin || profile.is_staff ? "/admin" : "/dashboard"} aria-label="casas.ao início">
            <span className="dashboard-brand-mark"><i className="ph ph-house-line" aria-hidden="true"></i></span>casas.ao
          </Link>
          <p className="dashboard-crumb">{crumbRoot} <span aria-hidden="true">/</span> {pageTitle}</p>
          <DashboardTopActions
            email={user.email}
            nome={nome}
            inicial={inicial}
            searchHref={searchHref}
            searchLabel={searchLabel}
            searchValue={searchValue}
            showSearch={showSearch}
            nPendencias={nNotifications}
            pendenciasHref={pendenciesHref}
          />
        </>
      ) : (
        <>
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-xl font-extrabold text-white">
              {inicial}
            </span>
            <div>
              <h1 className="text-xl font-extrabold leading-tight">{titulo || `Olá, ${user.username}`}</h1>
              <p className="text-[13px] text-muted">
                Perfil: {profile.get_tipo_display}
                {profile.is_anunciante && nAnuncios !== undefined
                  ? ` · ${nAnuncios} anúncio${nAnuncios === 1 ? "" : "s"}`
                  : ""}
              </p>
            </div>
          </div>
          {cta && (
            <Link href={ctaHref} className="btn btn-primary">
              <i className={`ph ${ctaHref === "/imoveis" ? "ph-compass" : "ph-plus"}`} aria-hidden="true"></i> {ctaLabel}
            </Link>
          )}
        </>
      )}
    </div>
  );
}
