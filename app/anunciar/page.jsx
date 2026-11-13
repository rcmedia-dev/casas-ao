import { redirect } from "next/navigation";
import { criarAnuncio } from "../actions";
import { getProfile, getResumoContadores, utilizadorOuEntrar } from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import AnuncioForm from "../../src/components/AnuncioForm";

export const metadata = { title: "Novo anúncio — Casas.ao" };

export default async function AnunciarPage() {
  const user = await utilizadorOuEntrar("/anunciar");
  const profile = await getProfile(user.id);
  if (!profile.is_anunciante) {
    redirect(`/dashboard?${new URLSearchParams({ msg: "Torna-te anunciante para criar anúncios.", tipo: "info" })}`);
  }
  const contadores = await getResumoContadores(user.id);
  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="anuncios" pageTitle="Novo anúncio">
      <AnuncioForm acao={criarAnuncio} />
    </DashboardLayout>
  );
}
