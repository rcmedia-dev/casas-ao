import { getProfile, getResumoContadores, utilizadorOuEntrar } from "../../../src/lib/painel";
import DashboardLayout from "../../../src/components/DashboardLayout";
import ContaPasswordForm from "../../../src/components/ContaPasswordForm";

export const metadata = { title: "Mudar password — Casas.ao" };
export default async function ContaPasswordPage() {
  const user = await utilizadorOuEntrar("/conta/password");
  const profile = await getProfile(user.id);
  const contadores = await getResumoContadores(user.id);

  return (
    <DashboardLayout user={user} profile={profile} contadores={contadores} active="conta" pageTitle="Palavra-passe" mainClassName="dashboard-settings-main">
      <section className="dashboard-intro dashboard-settings-intro">
        <div>
          <p className="dashboard-eyebrow">Segurança da conta</p>
          <h1 className="dashboard-title">Palavra-passe</h1>
          <p className="dashboard-intro-copy">Escolha uma palavra-passe forte que não utiliza noutros serviços.</p>
        </div>
      </section>
      <section className="card dashboard-settings-card dashboard-password-card" aria-labelledby="password-form-title">
        <div className="dashboard-settings-cardhead">
          <span className="dashboard-settings-icon" aria-hidden="true"><i className="ph ph-lock-key"></i></span>
          <div>
            <h2 id="password-form-title">Alterar palavra-passe</h2>
            <p>Confirme a palavra-passe atual para guardar a nova.</p>
          </div>
        </div>
        <ContaPasswordForm />
      </section>
    </DashboardLayout>
  );
}
