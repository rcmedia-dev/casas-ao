import { getDashboardDados, utilizadorOuEntrar } from "../../src/lib/painel";
import DashboardLayout from "../../src/components/DashboardLayout";
import BuyerDashboard from "../../src/components/BuyerDashboard";
import AdvertiserDashboard from "../../src/components/AdvertiserDashboard";

export const metadata = { title: "Dashboard — Casas.ao" };

export default async function DashboardPage() {
  const user = await utilizadorOuEntrar("/dashboard");
  const dados = await getDashboardDados(user.id);
  const { profile, contadores } = dados;

  return (
    <>
      <DashboardLayout user={user} profile={profile} contadores={contadores} active="resumo">
        {dados.anunciante ? (
          <AdvertiserDashboard dados={dados} user={user} />
        ) : (
          <BuyerDashboard dados={dados} contadores={contadores} user={user} />
        )}
      </DashboardLayout>
    </>
  );
}
