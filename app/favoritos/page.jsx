import Link from "next/link";
import { getProfile, getResumoContadores, listFavoritos, utilizadorOuEntrar } from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import PropertyCard from "../../src/components/PropertyCard";

export const metadata = { title: "Os meus favoritos — Casas.ao" };

export default async function FavoritosPage() {
  const user = await utilizadorOuEntrar("/favoritos");
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);
  const favoritos = await listFavoritos(user.id);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="favoritos" pageTitle="Favoritos">
      <div className="dashboard-page-heading">
        <h1 className="dashboard-page-title">Os meus favoritos <span>({favoritos.length})</span></h1>
        <Link href="/imoveis" className="btn btn-primary btn-sm"><i className="ph ph-compass" aria-hidden="true"></i> Explorar imóveis</Link>
      </div>

      {favoritos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {favoritos.map((fav) => (
            <PropertyCard key={fav.imovel.id} p={fav.imovel} isFav />
          ))}
        </div>
      ) : (
        <div className="dashboard-empty-panel">
          <i className="ph ph-heart" aria-hidden="true"></i>
          <h2>Nenhum favorito ainda</h2>
          <p>Guarde os imóveis de que gosta para os comparar e voltar a encontrá-los facilmente.</p>
          <Link href="/imoveis" className="btn btn-primary">Explorar imóveis</Link>
        </div>
      )}
    </DashboardLayout>
  );
}
