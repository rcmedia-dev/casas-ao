import Link from "next/link";
import { getProfile, getResumoContadores, utilizadorOuEntrar } from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import ContaDadosForm from "../../src/components/ContaDadosForm";
import ContaEliminarForm from "../../src/components/ContaEliminarForm";
import { tornarAnunciante } from "../actions";

export const metadata = { title: "Definições de conta — Casas.ao" };

export default async function ContaPage() {
  const user = await utilizadorOuEntrar("/conta");
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="conta" pageTitle="Definições" mainClassName="dashboard-settings-main">
      <section className="dashboard-intro dashboard-settings-intro">
        <div>
          <p className="dashboard-eyebrow">A sua conta</p>
          <h1 className="dashboard-title">Definições</h1>
          <p className="dashboard-intro-copy">Atualize os seus dados pessoais e as opções de segurança.</p>
        </div>
      </section>

      <section className="dashboard-settings-section" aria-labelledby="account-details-title">
        <div className="dashboard-settings-sectionhead">
          <div>
            <h2 id="account-details-title">Dados pessoais</h2>
            <p>As suas informações de contacto e identificação.</p>
          </div>
          <span className="badge-estado bg-primary/10 text-primary">{profile.get_tipo_display}</span>
        </div>
        <div className="card dashboard-settings-card">
          <ContaDadosForm user={user} telefone={profile.telefone} />
        </div>
      </section>

      <section id="anunciante" className="dashboard-settings-section" aria-labelledby="account-anunciante-title">
        <div className="dashboard-settings-sectionhead">
          <div>
            <h2 id="account-anunciante-title">Tipo de conta</h2>
            <p>Compradores procuram imóveis; anunciantes publicam-nos.</p>
          </div>
        </div>
        <div className="card dashboard-settings-card dashboard-security-card">
          <span className="dashboard-settings-icon" aria-hidden="true"><i className="ph ph-storefront"></i></span>
          <div className="dashboard-settings-cardcopy">
            <h3>Anunciante</h3>
            {profile.is_anunciante ? (
              <p>Já é anunciante. Pode criar e gerir os seus anúncios no painel.</p>
            ) : (
              <p>
                Para publicar anúncios, a sua conta tem de ser do tipo anunciante. A conversão é gratuita e
                imediata — mantém os seus favoritos, pedidos e visitas.
              </p>
            )}
          </div>
          {profile.is_anunciante ? (
            <Link href="/anunciar" className="btn btn-primary btn-sm">
              Anunciar imóvel <i className="ph ph-arrow-right" aria-hidden="true"></i>
            </Link>
          ) : (
            <form action={tornarAnunciante}>
              <button type="submit" className="btn btn-primary btn-sm">
                Tornar-me anunciante
              </button>
            </form>
          )}
        </div>
      </section>

      <section className="dashboard-settings-section" aria-labelledby="account-security-title">
        <div className="dashboard-settings-sectionhead">
          <div>
            <h2 id="account-security-title">Segurança</h2>
            <p>Controle o acesso à sua conta.</p>
          </div>
        </div>
        <div className="card dashboard-settings-card dashboard-security-card">
          <span className="dashboard-settings-icon" aria-hidden="true"><i className="ph ph-lock-key"></i></span>
          <div className="dashboard-settings-cardcopy">
            <h3>Palavra-passe</h3>
            <p>Altere a palavra-passe usada para entrar na sua conta.</p>
          </div>
          <Link href="/conta/password" className="btn btn-ghost btn-sm">
            Alterar palavra-passe <i className="ph ph-arrow-right" aria-hidden="true"></i>
          </Link>
        </div>
      </section>

      <section className="dashboard-settings-section" aria-labelledby="account-danger-title">
        <div className="dashboard-settings-sectionhead">
          <div>
            <h2 id="account-danger-title">Zona de risco</h2>
            <p>A eliminação da conta é permanente e não pode ser anulada.</p>
          </div>
        </div>
        <div className="card dashboard-settings-card dashboard-danger-card">
          <div className="dashboard-settings-cardhead">
            <span className="dashboard-settings-icon is-danger" aria-hidden="true"><i className="ph ph-warning"></i></span>
            <div>
              <h3>Eliminar conta</h3>
              <p>Remove permanentemente os seus dados, favoritos e anúncios.</p>
            </div>
          </div>
          <ContaEliminarForm />
        </div>
      </section>
    </DashboardLayout>
  );
}
