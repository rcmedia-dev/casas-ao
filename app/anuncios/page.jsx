import Link from "next/link";
import {
  ESTADO_LABEL,
  getProfile,
  getResumoContadores,
  listAnunciosDo,
  utilizadorOuEntrar,
} from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import AcoesAnuncio from "../../src/components/AcoesAnuncio";
import { intcomma } from "../../src/lib/texto";

export const metadata = { title: "Os meus anúncios — Casas.ao" };

const CHIPS = [
  ["", "Todos", "all"],
  ["publicado", "Publicados", "published"],
  ["em_revisao", "Em revisão", "review"],
  ["rascunho", "Rascunhos", "draft"],
  ["inativo", "Inativos", "inactive"],
  ["rejeitado", "Rejeitados", "rejected"],
];

function hrefAnuncios({ estado, q, ordenar }) {
  const params = new URLSearchParams();
  if (estado) params.set("estado", estado);
  if (q) params.set("q", q);
  if (ordenar && ordenar !== "recent") params.set("ordenar", ordenar);
  const query = params.toString();
  return query ? `/anuncios?${query}` : "/anuncios";
}

export default async function AnunciosPage({ searchParams }) {
  const user = await utilizadorOuEntrar("/anuncios");
  const sp = (await searchParams) || {};
  const estado = sp.estado || "";
  const q = String(sp.q || "").trim();
  const ordenar = ["recent", "views", "price"].includes(sp.ordenar) ? sp.ordenar : "recent";
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);
  const todosImoveis = await listAnunciosDo(user.id);
  const contagens = Object.fromEntries(CHIPS.map(([value, , key]) => [
    key,
    value ? todosImoveis.filter((imovel) => imovel.estado === value).length : todosImoveis.length,
  ]));
  const termo = q.toLocaleLowerCase("pt-AO");
  const imoveis = todosImoveis
    .filter((imovel) => !estado || imovel.estado === estado)
    .filter((imovel) => !termo || `${imovel.titulo} ${imovel.local}`.toLocaleLowerCase("pt-AO").includes(termo))
    .sort((a, b) => {
      if (ordenar === "views") return b.views_count - a.views_count;
      if (ordenar === "price") return b.preco - a.preco;
      return 0;
    });

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="anuncios" pageTitle="Os meus anúncios" searchValue={q}>
      <div className="dashboard-page-heading">
        <div>
          <p className="dashboard-eyebrow">Gestão dos seus imóveis</p>
          <h1 className="dashboard-title">Os meus anúncios</h1>
          <p className="dashboard-intro-copy">Acompanhe o estado e a atividade de cada imóvel.</p>
        </div>
        <Link href="/anunciar" className="btn btn-primary dashboard-cta"><i className="ph ph-plus" aria-hidden="true"></i> Anunciar imóvel</Link>
      </div>

      <div className="dashboard-announcements-toolbar">
        <nav className="dashboard-announcement-tabs" aria-label="Filtrar anúncios por estado">
          {CHIPS.map(([valor, label, key]) => (
            <Link
              key={key}
              href={hrefAnuncios({ estado: valor, q, ordenar })}
              aria-current={estado === valor ? "page" : undefined}
              className={`dashboard-announcement-tab ${estado === valor ? "active" : ""}`}
            >
              {label}<span>{String(contagens[key]).padStart(2, "0")}</span>
            </Link>
          ))}
        </nav>
        <form className="dashboard-announcement-mobile-search" action="/anuncios">
          {estado && <input type="hidden" name="estado" value={estado} />}
          {ordenar !== "recent" && <input type="hidden" name="ordenar" value={ordenar} />}
          <label className="dashboard-announcement-search">
            <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
            <input type="search" name="q" aria-label="Pesquisar por imóvel ou localização" placeholder="Pesquisar por imóvel ou localização" defaultValue={q} />
          </label>
          <button type="submit" className="dashboard-announcement-search-submit" aria-label="Pesquisar anúncios" title="Pesquisar"><i className="ph ph-arrow-right" aria-hidden="true"></i></button>
        </form>
      </div>

      <div className="dashboard-announcements-summary">
        <span><strong>{imoveis.length} anúncio{imoveis.length === 1 ? "" : "s"}</strong> nesta seleção</span>
        <form action="/anuncios" className="dashboard-announcements-sort">
          {estado && <input type="hidden" name="estado" value={estado} />}
          {q && <input type="hidden" name="q" value={q} />}
          <label htmlFor="anuncios-ordenar">Ordenar por</label>
          <select id="anuncios-ordenar" name="ordenar" defaultValue={ordenar}>
            <option value="recent">Mais recentes</option>
            <option value="views">Mais visualizados</option>
            <option value="price">Preço mais alto</option>
          </select>
          <button type="submit" aria-label="Aplicar ordenação" title="Aplicar ordenação"><i className="ph ph-arrow-right" aria-hidden="true"></i></button>
        </form>
      </div>

      {imoveis.length ? (
        <section className="dashboard-announcements-panel" aria-label="Lista de anúncios">
          <div className="dashboard-announcements-head" aria-hidden="true">
            <span>Imóvel</span><span>Visualizações</span><span>Favoritos</span><span>Contactos</span><span>Ações</span>
          </div>
          {imoveis.map((p) => {
            const estadoClass = {
              publicado: "published",
              em_revisao: "review",
              rascunho: "draft",
              inativo: "inactive",
              rejeitado: "rejected",
            }[p.estado] || "draft";
            return (
              <article key={p.id} className="dashboard-announcement-row">
                <div className="dashboard-announcement-main">
                  <Link href={`/imovel/${p.id}`} className="dashboard-announcement-photo" aria-label={`Ver anúncio ${p.titulo}`}>
                    {p.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.img} alt="" />
                    ) : <i className="ph ph-house-line" aria-hidden="true"></i>}
                    <span>{p.tipologia || "Imóvel"}</span>
                  </Link>
                  <div className="dashboard-announcement-copy">
                    <Link href={`/imovel/${p.id}`} className="dashboard-announcement-title">{p.titulo}</Link>
                    <span className="dashboard-announcement-meta">{p.local} · {p.transacao_label} · Kz {intcomma(p.preco)}</span>
                    <span className={`dashboard-announcement-status ${estadoClass}`}>
                      {ESTADO_LABEL[p.estado] || p.estado}
                    </span>
                  </div>
                </div>
                <div className="dashboard-announcement-value"><strong>{p.estado === "publicado" ? p.views_count : "—"}</strong><span>visualizações</span></div>
                <div className="dashboard-announcement-value"><strong>{p.estado === "publicado" ? p.favoritos_count : "—"}</strong><span>favoritos</span></div>
                <div className="dashboard-announcement-value"><strong>{p.estado === "publicado" ? p.leads_count : "—"}</strong><span>contactos</span></div>
                <AcoesAnuncio p={p} />
              </article>
            );
          })}
        </section>
      ) : (
        <div className="dashboard-empty-panel">
          <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
          <h2>{todosImoveis.length ? "Nenhum anúncio encontrado" : "Ainda não tem anúncios"}</h2>
          <p>{todosImoveis.length ? "Experimente outro filtro ou pesquise um termo diferente." : "Publique o seu primeiro imóvel para começar a receber contactos."}</p>
          {todosImoveis.length ? (
            <Link href="/anuncios" className="btn btn-ghost">Limpar filtros</Link>
          ) : (
            <Link href="/anunciar" className="btn btn-primary">Criar anúncio</Link>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
