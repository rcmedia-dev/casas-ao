import Link from "next/link";
import {
  getProfile,
  getResumoContadores,
  listLeadsEnviados,
  utilizadorOuEntrar,
} from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import LeadChatLauncher from "../../src/components/LeadChatLauncher";
import { dataLonga, truncatechars } from "../../src/lib/texto";

export const metadata = { title: "Os meus pedidos — Casas.ao" };

export default async function PedidosPage({ searchParams }) {
  const user = await utilizadorOuEntrar("/pedidos");
  const sp = (await searchParams) || {};
  const filtro = sp.f || "";
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);
  const leads = await listLeadsEnviados(user.id, filtro);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="pedidos" pageTitle="Pedidos">
      <div className="dashboard-page-heading dashboard-filter-heading">
        <h1 className="dashboard-page-title">Os meus pedidos de contacto</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/pedidos" className={`chip ${!filtro ? "chip-active" : ""}`}>Todos</Link>
          <Link href="/pedidos?f=aguardando" className={`chip ${filtro === "aguardando" ? "chip-active" : ""}`}>À espera</Link>
          <Link href="/pedidos?f=respondidos" className={`chip ${filtro === "respondidos" ? "chip-active" : ""}`}>Respondidos</Link>
        </div>
      </div>

      {leads.length ? (
        <div className="grid gap-3">
          {leads.map((lead) => (
            <article key={lead.id} className="card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">
                  {lead.imovel ? (
                    <Link href={`/imovel/${lead.imovel.id}`} className="hover:text-primary transition">
                      {truncatechars(lead.imovel.titulo, 56)}
                    </Link>
                  ) : "Contacto geral"}
                </p>
                <p className="text-[13px] text-muted">
                  Enviado · {dataLonga(lead.criado_em)}{lead.mensagem ? ` · «${truncatechars(lead.mensagem, 90)}»` : ""}
                </p>
              </div>
              {lead.tratado ? (
                <span className="text-xs font-bold text-primary-dark">Respondido</span>
              ) : (
                <span className="text-xs font-semibold text-primary-dark">À espera de resposta</span>
              )}
              <LeadChatLauncher lead={lead} currentUser={user} />
            </article>
          ))}
        </div>
      ) : (
        <div className="dashboard-empty-panel">
          <i className="ph ph-paper-plane-tilt" aria-hidden="true"></i>
          <h2>Sem pedidos ainda</h2>
          <p>Quando contactar um anunciante, o pedido aparece aqui.</p>
          <Link href="/imoveis" className="btn btn-primary">Explorar imóveis</Link>
        </div>
      )}
    </DashboardLayout>
  );
}
