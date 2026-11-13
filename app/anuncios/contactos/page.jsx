import Link from "next/link";
import { redirect } from "next/navigation";
import {
  getProfile,
  getResumoContadores,
  listLeadsRecebidos,
  utilizadorOuEntrar,
} from "../../../src/lib/painel";
import DashboardLayout from "../../../src/components/DashboardLayout";
import LeadContactosList from "../../../src/components/LeadContactosList";

export const metadata = { title: "Contactos recebidos — Casas.ao" };

export default async function ContactosPage({ searchParams }) {
  const user = await utilizadorOuEntrar("/anuncios/contactos");
  const sp = (await searchParams) || {};
  const filtro = sp.f || "";
  const profile = await getProfile(user.id);
  if (!profile.is_anunciante) redirect("/dashboard");
  const contadores = await getResumoContadores(user.id);
  const leads = await listLeadsRecebidos(user.id, filtro);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="contactos" pageTitle="Contactos recebidos">
      <div className="dashboard-page-heading dashboard-filter-heading">
        <h1 className="dashboard-page-title">Contactos recebidos <span>({leads.length})</span></h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/anuncios/contactos" className={`chip ${!filtro ? "chip-active" : ""}`}>Todos</Link>
          <Link href="/anuncios/contactos?f=novos" className={`chip ${filtro === "novos" ? "chip-active" : ""}`}>Novos</Link>
          <Link href="/anuncios/contactos?f=tratados" className={`chip ${filtro === "tratados" ? "chip-active" : ""}`}>Tratados</Link>
        </div>
      </div>

      {leads.length ? (
        <LeadContactosList leads={leads} anunciante={{ id: user.id, email: user.email, nome: user.nome }} />
      ) : (
        <div className="dashboard-empty-panel">
          <i className="ph ph-chats-circle" aria-hidden="true"></i>
          <h2>Sem contactos ainda</h2>
          <p>Quando os teus anúncios receberem interessados, aparecem aqui.</p>
          <Link href="/anunciar" className="btn btn-primary">Criar anúncio</Link>
        </div>
      )}
    </DashboardLayout>
  );
}
