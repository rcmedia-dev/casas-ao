import Link from "next/link";
import { marcarLeadTratado } from "../../app/actions";
import { dataCurta, intcomma, truncatechars } from "../lib/texto";

function BadgeEstado({ imovel }) {
  if (imovel.estado === "publicado") return <span className="dashboard-status published">Publicado</span>;
  if (imovel.estado === "em_revisao") return <span className="dashboard-status review">Em revisão</span>;
  if (imovel.estado === "rejeitado") return <span className="dashboard-status rejected">{imovel.get_estado_display}</span>;
  return <span className="dashboard-status">{imovel.get_estado_display}</span>;
}

export default function AdvertiserDashboard({ dados, user }) {
  const nome = user.nome || user.username;
  const metricas = [
    { label: "Anúncios publicados", valor: dados.stats.publicados, detalhe: "visíveis na pesquisa", icon: "ph-check-circle", tone: "bg-orange/10 text-primary-dark" },
    { label: "Em revisão", valor: dados.stats.em_revisao, detalhe: "validação em curso", icon: "ph-hourglass-medium", tone: "bg-primary/10 text-primary-dark" },
    { label: "Visualizações", valor: dados.stats.total_views, detalhe: "nos anúncios publicados", icon: "ph-eye", tone: "bg-body text-primary-dark" },
    { label: "Favoritos", valor: dados.stats.fav_total, detalhe: "nos seus imóveis", icon: "ph-heart", tone: "bg-orange/10 text-primary-dark" },
    { label: "Contactos novos", valor: dados.stats.leads_novos, detalhe: "por responder", icon: "ph-chat-circle-dots", tone: "bg-primary/10 text-primary-dark" },
  ];

  return (
    <>
      <section className="dashboard-intro">
        <div>
          <p className="dashboard-eyebrow">
            O seu negócio, num só lugar
          </p>
          <h1 className="dashboard-title">Bom dia, {nome}.</h1>
          <p className="dashboard-intro-copy">Acompanhe os seus anúncios, visualizações e contactos recebidos.</p>
        </div>
        <Link href="/anunciar" className="btn btn-primary dashboard-cta">
          <i className="ph ph-plus-circle" aria-hidden="true"></i> Anunciar imóvel
        </Link>
      </section>

      <section className="dashboard-metrics dashboard-metrics-advertiser" aria-label="Resumo da atividade">
        {metricas.map((metrica) => (
          <article key={metrica.label} className="dashboard-metric">
            <span className={`dashboard-metric-icon ${metrica.tone}`} aria-hidden="true">
              <i className={`ph ${metrica.icon} text-xl`}></i>
            </span>
            <div className="dashboard-metric-copy">
              <span>{metrica.label}</span>
              <strong>{metrica.valor}</strong>
              <small>{metrica.detalhe}</small>
            </div>
          </article>
        ))}
      </section>

      <div className="dashboard-content-grid">
        <section aria-labelledby="advertiser-listings-title">
          <div className="dashboard-section-heading">
            <div>
              <h2 id="advertiser-listings-title">Anúncios recentes</h2>
              <p>Estado e atividade dos seus imóveis</p>
            </div>
            <Link href="/anuncios" className="dashboard-text-link">
              Ver todos <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
            </Link>
          </div>

          {dados.recentesRows.length ? (
            <div className="dashboard-panel">
              {dados.recentesRows.slice(0, 4).map((row, index) => (
                <article key={row.p.id} className={`dashboard-listing-row ${index < Math.min(dados.recentesRows.length, 4) - 1 ? "is-divided" : ""}`}>
                  <Link href={`/imovel/${row.p.id}`} className="dashboard-listing-property group">
                    <span className="dashboard-listing-photo">
                      {row.p.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={row.p.img} className="h-full w-full object-cover" alt="" />
                      ) : (
                        <span className="grid h-full place-items-center text-xl text-muted" aria-hidden="true"><i className="ph ph-house-line"></i></span>
                      )}
                    </span>
                    <span className="dashboard-listing-copy">
                      <strong>{truncatechars(row.p.titulo, 45)}</strong>
                      <span>{row.p.local} · {row.p.transacao_label} · Kz {intcomma(row.p.preco)}</span>
                      <BadgeEstado imovel={row.p} />
                    </span>
                  </Link>
                  <div className="dashboard-listing-stat">
                    <strong>{row.p.estado === "publicado" ? row.p.views_count : "—"}</strong>
                    <span>visualizações</span>
                    {row.p.estado === "publicado" && <div className="dashboard-listing-bar"><span style={{ width: `${row.pct_views}%` }}></span></div>}
                  </div>
                  <div className="dashboard-listing-stat">
                    <strong>{row.p.estado === "publicado" ? row.p.favoritos_count : "—"}</strong>
                    <span>favoritos</span>
                  </div>
                </article>
              ))}
              <div className="dashboard-panel-foot">
                <Link href="/anuncios">
                  Gerir anúncios <i className="ph ph-arrow-right" aria-hidden="true"></i>
                </Link>
              </div>
            </div>
          ) : (
            <div className="dashboard-panel dashboard-empty-state">
              <i className="ph ph-house-line" aria-hidden="true"></i>
              <h3>Ainda não tem anúncios</h3>
              <p>Publique o seu primeiro imóvel para começar a receber contactos.</p>
              <Link href="/anunciar" className="btn btn-primary btn-sm">Criar anúncio</Link>
            </div>
          )}
        </section>

        <aside className="dashboard-aside" id="advertiser-performance">
          <section className="dashboard-panel" aria-labelledby="advertiser-views-title">
            <div className="dashboard-panel-head">
              <div>
                <h2 id="advertiser-views-title">Visualizações</h2>
                <p>Desempenho por anúncio</p>
              </div>
              <Link href="/anuncios/estatisticas" aria-label="Ver estatísticas" className="dashboard-panel-action">
                <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
              </Link>
            </div>
            {dados.recentesRows.length ? (
              <div className="dashboard-performance-list">
                {dados.recentesRows.slice(0, 4).map((row) => (
                  <div key={row.p.id} className="dashboard-performance-row">
                    <div className="dashboard-performance-label">
                      <span>{row.p.titulo}</span>
                      <strong>{row.p.estado === "publicado" ? row.p.views_count : "—"}</strong>
                    </div>
                    <div className="dashboard-performance-bar" role="img" aria-label={`${row.p.views_count} visualizações`}>
                      <span style={{ width: `${row.p.estado === "publicado" ? row.pct_bar : 0}%` }}></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="dashboard-empty-copy">As visualizações aparecem aqui quando publicar um imóvel.</p>
            )}
            <div className="dashboard-performance-foot">
              <span>Contactos por responder</span>
              <Link href="/anuncios/contactos">{dados.stats.leads_novos}</Link>
            </div>
          </section>

          {dados.stats.em_revisao > 0 && (
            <div className="dashboard-tip">
              <i className="ph ph-hourglass-medium" aria-hidden="true"></i>
              <div>
                <strong>{dados.stats.em_revisao} anúncio{dados.stats.em_revisao === 1 ? "" : "s"} em revisão</strong>
                <p>A equipa está a validar o seu anúncio. Avisaremos quando ficar publicado.</p>
              </div>
            </div>
          )}
        </aside>
      </div>

      <section className="dashboard-contacts" aria-labelledby="advertiser-leads-title">
        <div className="dashboard-section-heading">
          <div>
            <h2 id="advertiser-leads-title">Contactos recebidos</h2>
            <p>Responda aos interessados nos seus imóveis</p>
          </div>
          <Link href="/anuncios/contactos" className="dashboard-text-link">
            Ver todos <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
          </Link>
        </div>
        {dados.leads.length ? (
          <div className="dashboard-panel dashboard-contact-list">
            {dados.leads.map((lead, index) => (
              <article key={lead.id} className={`dashboard-contact-row ${index < dados.leads.length - 1 ? "is-divided" : ""}`}>
                <span className={`dashboard-request-icon ${lead.tratado ? "is-treated" : ""}`} aria-hidden="true">
                  <i className={`ph ${lead.tratado ? "ph-check" : "ph-user"} text-lg`}></i>
                </span>
                <div className="dashboard-contact-copy">
                  <strong>{lead.imovel ? truncatechars(lead.imovel.titulo, 40) : "Contacto geral"}</strong>
                  <p>{lead.nome} · {lead.email} · {dataCurta(lead.criado_em)}</p>
                </div>
                {lead.tratado ? (
                  <span className="dashboard-contact-status">Tratado</span>
                ) : (
                  <form action={marcarLeadTratado}>
                    <input type="hidden" name="id" value={lead.id} />
                    <button type="submit" className="dashboard-contact-action">Marcar como tratado</button>
                  </form>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-panel dashboard-empty-state">
            <h3>Ainda não recebeu contactos</h3>
            <p>Os pedidos dos interessados aparecerão aqui.</p>
          </div>
        )}
      </section>
    </>
  );
}