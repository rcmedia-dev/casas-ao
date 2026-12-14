import Link from "next/link";
import {
  getProfile,
  getResumoContadores,
  listVisitasDoUtilizadorSeguro,
  utilizadorOuEntrar,
} from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import VisitaAcoes from "../../src/components/VisitaAcoes";
import { dataLonga } from "../../src/lib/texto";

export const metadata = { title: "As minhas visitas — Casas.ao" };

const ESTADOS = {
  pedido: "Pedido",
  confirmada: "Confirmada",
  reagendada: "Reagendada",
  realizada: "Realizada",
  cancelada: "Cancelada",
  nao_compareceu: "Não compareceu",
  recusada: "Recusada",
};

export default async function VisitasPage() {
  const user = await utilizadorOuEntrar("/visitas");
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);
  const visitas = await listVisitasDoUtilizadorSeguro(user.id);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="visitas" pageTitle="Visitas">
      <div className="dashboard-page-heading dashboard-filter-heading">
        <h1 className="dashboard-page-title">As minhas visitas</h1>
        <Link href="/imoveis" className="btn btn-primary btn-sm"><i className="ph ph-compass" aria-hidden="true"></i> Explorar imóveis</Link>
      </div>

      {visitas.length ? (
        <div className="grid gap-3">
          {visitas.map((v) => (
            <article key={v.id} className="card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">
                  {v.imovel_id ? (
                    <Link href={`/imovel/${v.imovel_id}`} className="hover:text-primary transition">
                      Visita ao imóvel · {dataLonga(v.inicio)}
                    </Link>
                  ) : (
                    <>Visita · {dataLonga(v.inicio)}</>
                  )}
                </p>
                <p className="text-[13px] text-muted">
                  {v.comoComprador ? "Pedido por ti" : "Pedido recebido"} · {ESTADOS[v.estado] || v.estado}
                  {v.fim ? ` · até ${dataLonga(v.fim)}` : ""}
                  {v.nota ? ` · «${v.nota}»` : ""}
                </p>
              </div>
              <VisitaAcoes visita={v} />
            </article>
          ))}
        </div>
      ) : (
        <div className="dashboard-empty-panel">
          <i className="ph ph-calendar-blank" aria-hidden="true"></i>
          <h2>Sem visitas ainda</h2>
          <p>Quando pedires uma visita a partir de um anúncio, ela aparece aqui.</p>
          <Link href="/imoveis" className="btn btn-primary">Explorar imóveis</Link>
        </div>
      )}
    </DashboardLayout>
  );
}
