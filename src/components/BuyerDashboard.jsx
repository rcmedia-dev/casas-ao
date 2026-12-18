import Link from "next/link";
import { tornarAnunciante } from "../../app/actions";
import { dataCurta, intcomma } from "../lib/texto";

export default function BuyerDashboard({ dados, contadores, user }) {
  const nome = user.nome || user.username;
  const metricas = [
    {
      label: "Imóveis favoritos",
      valor: contadores.n_favoritos,
      detalhe: "imóveis guardados",
      icon: "ph-heart",
      tone: "bg-orange/10 text-primary-dark",
    },
    {
      label: "Pedidos enviados",
      valor: contadores.n_pedidos,
      detalhe: `${dados.pedidos.respondidos} respondido${dados.pedidos.respondidos === 1 ? "" : "s"}`,
      icon: "ph-paper-plane-tilt",
      tone: "bg-primary/10 text-primary-dark",
    },
    {
      label: "A aguardar resposta",
      valor: dados.pedidos.aguardando,
      detalhe: "à espera do anunciante",
      icon: "ph-hourglass-medium",
      tone: "bg-body text-primary-dark",
    },
  ];

  return (
    <>
      <section className="dashboard-intro">
        <div>
          <p className="dashboard-eyebrow">
            A sua procura, num só lugar
          </p>
          <h1 className="dashboard-title">Bom dia, {nome}.</h1>
          <p className="dashboard-intro-copy">Acompanhe os imóveis guardados e as respostas dos anunciantes.</p>
        </div>
        <Link href="/imoveis" className="btn btn-primary dashboard-cta">
          <i className="ph ph-compass" aria-hidden="true"></i> Explorar imóveis
        </Link>
      </section>

      <section className="dashboard-metrics dashboard-metrics-buyer" aria-label="Resumo da conta">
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

      <div className="dashboard-buyer-grid">
        <section aria-labelledby="buyer-favorites-title">
          <div className="dashboard-section-heading">
            <div>
              <h2 id="buyer-favorites-title">
                Os seus favoritos
              </h2>
              <p>Imóveis que guardou para ver mais tarde</p>
            </div>
            <Link href="/favoritos" className="dashboard-text-link">
              Ver todos <i className="ph ph-arrow-up-right" aria-hidden="true"></i>
            </Link>
          </div>

          {dados.favoritos.length ? (
            <div className="dashboard-property-grid">
              {dados.favoritos.map(({ imovel }) => (
                <Link
                  key={imovel.id}
                  href={`/imovel/${imovel.id}`}
                  className="dashboard-property-card group"
                >
                  <div className="dashboard-property-photo">
                    {imovel.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imovel.img}
                        alt={imovel.titulo || "Imóvel favorito"}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-3xl text-muted" aria-hidden="true">
                        <i className="ph ph-house-line"></i>
                      </span>
                    )}
                    <span className="absolute left-2 top-2 rounded-md bg-white px-2 py-1 text-xs font-bold text-primary-dark shadow-card sm:left-3 sm:top-3">
                      {imovel.tipo === "arrendar" ? "Arrendar" : "Comprar"}
                    </span>
                    <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white text-orange shadow-card sm:right-3 sm:top-3" aria-hidden="true">
                      <i className="ph-fill ph-heart text-lg"></i>
                    </span>
                  </div>
                  <div className="dashboard-property-body">
                    <p>{imovel.tipologia || "Imóvel"}</p>
                    <h3>
                      {imovel.titulo}
                    </h3>
                    <p className="dashboard-property-location">
                      <i className="ph ph-map-pin shrink-0 text-orange" aria-hidden="true"></i>{imovel.local}
                    </p>
                    <p className="dashboard-property-price">
                      Kz {intcomma(imovel.preco)}
                      {imovel.tipo === "arrendar" && <span className="ml-1 text-xs font-medium text-muted">/ mês</span>}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted" aria-label="Características do imóvel">
                      {imovel.quartos > 0 && <span><i className="ph ph-bed" aria-hidden="true"></i> {imovel.quartos}</span>}
                      {imovel.wc > 0 && <span><i className="ph ph-bathtub" aria-hidden="true"></i> {imovel.wc}</span>}
                      {imovel.area > 0 && <span><i className="ph ph-ruler" aria-hidden="true"></i> {imovel.area} m²</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="dashboard-panel dashboard-empty-state">
              <i className="ph ph-heart" aria-hidden="true"></i>
              <h3>Ainda não tem favoritos</h3>
              <p>Guarde imóveis para os comparar e voltar a encontrá-los facilmente.</p>
              <Link href="/imoveis" className="btn btn-primary btn-sm">
                Explorar imóveis
              </Link>
            </div>
          )}
        </section>

        <aside className="dashboard-aside">
          <section className="dashboard-request-panel" aria-labelledby="buyer-requests-title">
            <div className="dashboard-panel-head">
              <div>
                <h2 id="buyer-requests-title">
                  Pedidos de contacto
                </h2>
                <p>Acompanhe as respostas dos anunciantes</p>
              </div>
              <span className="min-w-6 rounded-md bg-orange/10 px-2 py-1 text-center text-xs font-extrabold text-primary-dark" aria-label={`${dados.pedidos.aguardando} pedidos à espera de resposta`}>
                {dados.pedidos.aguardando}
              </span>
            </div>

            {dados.leads.length ? (
              <div className="dashboard-request-list">
                {dados.leads.slice(0, 3).map((lead) => (
                    <article key={lead.id} className="dashboard-request-row">
                    <span
                      className={`dashboard-request-icon ${lead.tratado ? "is-treated" : ""}`}
                      aria-hidden="true"
                    >
                      <i className={`ph ${lead.tratado ? "ph-check" : "ph-clock"} text-lg`}></i>
                    </span>
                    <div className="dashboard-request-copy">
                      <strong>
                        {lead.imovel ? lead.imovel.titulo : "Contacto geral"}
                      </strong>
                      <p>Pedido enviado · {dataCurta(lead.criado_em)}</p>
                      <p className={`status ${lead.tratado ? "text-green-800" : "text-orange-800"}`}>
                        <i className={`ph ${lead.tratado ? "ph-check-circle" : "ph-hourglass"}`} aria-hidden="true"></i>
                        {lead.tratado ? "Anunciante respondeu" : "À espera de resposta"}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty-state">
                <h3>Ainda não enviou pedidos</h3>
                <p>Quando contactar um anunciante, o estado aparecerá aqui.</p>
              </div>
            )}

            <div className="dashboard-request-foot">
              <Link href="/pedidos">
                Acompanhar pedidos <i className="ph ph-arrow-right" aria-hidden="true"></i>
              </Link>
            </div>
          </section>

          <div className="dashboard-tip">
            <i className="ph ph-lightbulb" aria-hidden="true"></i>
            <div>
              <strong>
                {dados.pedidos.aguardando > 0 ? "Tem pedidos por acompanhar" : "Continue a sua procura"}
              </strong>
              <p>
                {dados.pedidos.aguardando > 0
                  ? `Tem ${dados.pedidos.aguardando} pedido${dados.pedidos.aguardando === 1 ? "" : "s"} à espera de resposta.`
                  : "Guarde os imóveis de que gosta para os comparar mais tarde."}
              </p>
            </div>
          </div>

          <div className="dashboard-tip">
            <i className="ph ph-storefront" aria-hidden="true"></i>
            <div>
              <strong>Tem imóveis para arrendar ou vender?</strong>
              <p>Torne-se anunciante gratuitamente e publique os seus anúncios.</p>
              <form action={tornarAnunciante} className="mt-3">
                <button type="submit" className="btn btn-primary btn-sm">
                  Tornar-me anunciante
                </button>
              </form>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}