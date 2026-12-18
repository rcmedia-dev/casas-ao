import { criarAnuncio, tornarAnunciante } from "../actions";
import { getProfile, getResumoContadores, utilizadorOuEntrar } from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import AnuncioForm from "../../src/components/AnuncioForm";

export const metadata = { title: "Novo anúncio — Casas.ao" };

export default async function AnunciarPage() {
  const user = await utilizadorOuEntrar("/anunciar");
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);

  if (!profile.is_anunciante) {
    return (
      <DashboardLayout user={user} profile={profile} contadores={contadores} active="anuncios" pageTitle="Novo anúncio">
        <section className="dashboard-panel dashboard-empty-state" aria-labelledby="tornar-anunciante-title">
          <i className="ph ph-storefront" aria-hidden="true"></i>
          <h2 id="tornar-anunciante-title">Precisa de uma conta de anunciante</h2>
          <p>
            Para publicar anúncios, a sua conta tem de ser do tipo anunciante. A conversão é gratuita e imediata —
            mantém os seus favoritos, pedidos e visitas.
          </p>
          <form action={tornarAnunciante} className="mt-5">
            <input type="hidden" name="next" value="/anunciar" />
            <button type="submit" className="btn btn-primary">
              <i className="ph ph-storefront" aria-hidden="true"></i> Tornar-me anunciante
            </button>
          </form>
        </section>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="anuncios" pageTitle="Novo anúncio">
      <AnuncioForm acao={criarAnuncio} />
    </DashboardLayout>
  );
}
