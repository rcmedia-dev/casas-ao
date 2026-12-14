import Link from "next/link";
import {
  getProfile,
  getResumoContadores,
  listPesquisasDoUtilizador,
  utilizadorOuEntrar,
} from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import PesquisaRemover from "../../src/components/PesquisaRemover";
import { dataLonga } from "../../src/lib/texto";
import { descricaoDaPesquisa } from "../../src/pesquisas.js";

export const metadata = { title: "Pesquisas guardadas — Casas.ao" };

export default async function PesquisasPage() {
  const user = await utilizadorOuEntrar("/pesquisas");
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);
  const pesquisas = await listPesquisasDoUtilizador(user.id);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="pesquisas" pageTitle="Pesquisas guardadas">
      <div className="dashboard-page-heading dashboard-filter-heading">
        <h1 className="dashboard-page-title">Pesquisas guardadas</h1>
        <Link href="/imoveis" className="btn btn-primary btn-sm"><i className="ph ph-compass" aria-hidden="true"></i> Explorar imóveis</Link>
      </div>

      {pesquisas.length ? (
        <div className="grid gap-3">
          {pesquisas.map((p) => (
            <article key={p.id} className="card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">{descricaoDaPesquisa(p.filtros || {})}</p>
                <p className="text-[13px] text-muted">
                  Guardada · {p.criado_em ? dataLonga(p.criado_em) : "sem data"} · canal {p.canal} · frequência {p.frequencia} · {p.ativo ? "alerta ativo" : "alerta desativado"}
                </p>
              </div>
              <PesquisaRemover id={p.id} />
            </article>
          ))}
        </div>
      ) : (
        <div className="dashboard-empty-panel">
          <i className="ph ph-magnifying-glass" aria-hidden="true"></i>
          <h2>Sem pesquisas guardadas</h2>
          <p>Guarda uma pesquisa em Explorar e recebe alertas de novidades nas tuas preferências.</p>
          <Link href="/imoveis" className="btn btn-primary">Explorar imóveis</Link>
        </div>
      )}
    </DashboardLayout>
  );
}
