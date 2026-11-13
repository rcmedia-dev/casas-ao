import { notFound } from "next/navigation";
import { editarAnuncio } from "../../../actions";
import { getAnuncioDo, getGaleria, getProfile, getResumoContadores, utilizadorOuEntrar } from "../../../../src/lib/painel";
import DashboardLayout from "../../../../src/components/DashboardLayout";
import AnuncioForm from "../../../../src/components/AnuncioForm";

export const metadata = { title: "Editar anúncio — Casas.ao" };

export default async function EditarAnuncioPage({ params }) {
  const { id } = await params;
  const user = await utilizadorOuEntrar(`/anuncio/${id}/editar`);
  const [profile, contadores] = await Promise.all([getProfile(user.id), getResumoContadores(user.id)]);
  const imovel = await getAnuncioDo(user.id, id);
  if (!imovel) notFound();
  const galeria = await getGaleria(id);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="anuncios" pageTitle="Editar anúncio">
      <AnuncioForm imovel={imovel} galeria={galeria} acao={editarAnuncio} />
    </DashboardLayout>
  );
}
