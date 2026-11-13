import Link from "next/link";
import { redirect } from "next/navigation";
import {
  getEstatisticas,
  getProfile,
  getResumoContadores,
  utilizadorOuEntrar,
} from "../../../src/lib/painel";
import DashboardLayout from "../../../src/components/DashboardLayout";

export const metadata = { title: "Estatísticas — Casas.ao" };

function estadoClasse(estado) {
  if (estado === "publicado") return "published";
  if (estado === "em_revisao") return "review";
  if (estado === "rejeitado") return "rejected";
  if (estado === "inativo") return "inactive";
  return "draft";
}

export default async function EstatisticasPage({ searchParams }) {
  const user = await utilizadorOuEntrar("/anuncios/estatisticas");
  const profile = await getProfile(user.id);
  if (!profile.is_anunciante) redirect("/dashboard");
  const contadores = await getResumoContadores(user.id);
  const params = (await searchParams) || {};
  const ordenar = ["views", "favorites", "contacts", "conversion"].includes(params.ordenar) ? params.ordenar : "views";
  const dados = await getEstatisticas(user.id);
  const linhas = [...dados.linhas].sort((a, b) => {
    if (ordenar === "favorites") return b.favs - a.favs || b.im.views_count - a.im.views_count;
    if (ordenar === "contacts") return b.contactos - a.contactos || b.im.views_count - a.im.views_count;
    if (ordenar === "conversion") return b.conv - a.conv || b.im.views_count - a.im.views_count;
    return b.im.views_count - a.im.views_count;
  });
  const viewsMax = Math.max(0, ...linhas.map((row) => row.im.views_count || 0));

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="estatisticas" pageTitle="Estatísticas">
      <div className="dashboard-page-heading dashboard-stats-heading">
        <div>
          <p className="dashboard-eyebrow">Desempenho do portfólio</p>
          <h1 className="dashboard-title">Estatísticas</h1>
          <p className="dashboard-intro-copy">Veja como os seus anúncios estão a gerar interesse.</p>
        </div>
        <Link href="/anuncios" className="btn btn-ghost btn-sm"><i className="ph ph-buildings" aria-hidden="true"></i> Os meus anúncios</Link>
      </div>

      <section className="dashboard-stats-metrics" aria-label="Resumo de desempenho">
        <article className="dashboard-stats-metric">
          <span className="dashboard-stats-icon"><i className="ph ph-eye" aria-hidden="true"></i></span>
          <div><span>Visualizações</span><strong>{dados.total_views.toLocaleString("pt-AO")}</strong><small>nos anúncios publicados</small></div>
        </article>
        <article className="dashboard-stats-metric">
          <span className="dashboard-stats-icon"><i className="ph ph-heart" aria-hidden="true"></i></span>
          <div><span>Favoritos</span><strong>{dados.total_favs.toLocaleString("pt-AO")}</strong><small>em todos os seus anúncios</small></div>
        </article>
        <article className="dashboard-stats-metric">
          <span className="dashboard-stats-icon"><i className="ph ph-chat-circle-text" aria-hidden="true"></i></span>
          <div><span>Contactos</span><strong>{dados.total_contactos.toLocaleString("pt-AO")}</strong><small>pedidos recebidos</small></div>
        </article>
      </section>

      <section aria-labelledby="dashboard-stats-table-title">
        <div className="dashboard-section-heading dashboard-stats-section-heading">
          <div>
            <h2 id="dashboard-stats-table-title">Desempenho por imóvel</h2>
            <p>Compare visualizações, favoritos e contactos recebidos.</p>
          </div>
          <form action="/anuncios/estatisticas" className="dashboard-stats-sort">
            <label htmlFor="stats-sort">Ordenar por</label>
            <select id="stats-sort" name="ordenar" defaultValue={ordenar}>
              <option value="views">Visualizações</option>
              <option value="favorites">Favoritos</option>
              <option value="contacts">Contactos</option>
              <option value="conversion">Conversão</option>
            </select>
            <button type="submit" aria-label="Aplicar ordenação" title="Aplicar ordenação"><i className="ph ph-arrow-right" aria-hidden="true"></i></button>
          </form>
        </div>

        {linhas.length ? (
          <div className="dashboard-stats-table" role="region" aria-label="Desempenho por imóvel">
            <div className="dashboard-stats-head" aria-hidden="true">
              <span>Imóvel</span><span>Visualizações</span><span>Favoritos</span><span>Contactos</span><span>Conversão</span>
            </div>
            {linhas.map((row) => {
              const status = estadoClasse(row.im.estado);
              const views = Math.max(0, Number(row.im.views_count) || 0);
              const viewsWidth = viewsMax ? Math.round((views * 100) / viewsMax) : 0;
              const conversionWidth = Math.min(100, Math.round((row.conv * 20)));
              const statusText = row.im.get_estado_display || row.im.estado;
              return (
                <article key={row.im.id} className="dashboard-stats-row">
                  <div className="dashboard-stats-property">
                    <Link className="dashboard-stats-thumb" href={`/imovel/${row.im.id}`} aria-label={`Ver ${row.im.titulo}`}>
                      {row.im.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={row.im.img} alt="" />
                      ) : <i className="ph ph-house-line" aria-hidden="true"></i>}
                    </Link>
                    <div className="dashboard-stats-property-copy">
                      <Link href={`/imovel/${row.im.id}`}>{row.im.titulo}</Link>
                      <span>{row.im.local}</span>
                      <span className={`dashboard-stats-status ${status}`}>{statusText}</span>
                    </div>
                  </div>
                  <div className="dashboard-stats-value dashboard-stats-views">
                    <strong>{row.im.estado === "em_revisao" ? "0" : views.toLocaleString("pt-AO")}</strong>
                    <span>visualizações</span>
                    <span className="dashboard-stats-bar" role="img" aria-label={`${viewsWidth} por cento do máximo de visualizações`}><i style={{ width: `${viewsWidth}%` }}></i></span>
                  </div>
                  <div className="dashboard-stats-value"><strong>{row.favs.toLocaleString("pt-AO")}</strong><span>favoritos</span></div>
                  <div className="dashboard-stats-value"><strong>{row.contactos.toLocaleString("pt-AO")}</strong><span>contactos</span></div>
                  <div className="dashboard-stats-conversion">
                    {views > 0 ? <><strong>{row.conv.toFixed(1)}%</strong><span role="img" aria-label={`Conversão de ${row.conv.toFixed(1)} por cento`}><i style={{ width: `${conversionWidth}%` }}></i></span></> : <strong className="no-data">—</strong>}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="dashboard-empty-panel">
            <i className="ph ph-chart-bar" aria-hidden="true"></i>
            <h2>Sem estatísticas ainda</h2>
            <p>Cria um anúncio para começar a acompanhar o seu desempenho.</p>
            <Link href="/anunciar" className="btn btn-primary">Criar anúncio</Link>
      </div>
        )}
        <p className="dashboard-stats-note">A conversão representa a percentagem de visualizações que gerou contactos.</p>
      </section>
    </DashboardLayout>
  );
}
