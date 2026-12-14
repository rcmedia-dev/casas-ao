import { redirect } from "next/navigation";
import { getSessionUser } from "../../src/lib/session.js";
import { getProfile, getResumoContadores, utilizadorOuEntrar } from "../../src/lib/painel";
import { temPapel } from "../../src/lib/regras.js";
import { listModerationQueue, listDenuncias, listUtilizadores, getUserStats } from "../../src/lib/db.js";
import DashboardLayout from "../../src/components/DashboardLayout";
import ModeracaoClient from "./ModeracaoClient.jsx";

export const dynamic = "force-dynamic";

export const metadata = { title: "Backoffice — Casas.ao" };

export default async function AdminPage() {
  const user = await utilizadorOuEntrar("/admin");
  if (!temPapel(user, ["administrador", "moderador", "gestor_comercial", "suporte"])) {
    redirect("/dashboard?msg=" + encodeURIComponent("Sem acesso ao backoffice.") + "&tipo=error");
  }

  const podeModerar = temPapel(user, ["administrador", "moderador"]);
  const podeUtilizadores = temPapel(user, ["administrador"]);

  const [fila, denuncias, utilizadores, stats] = await Promise.all([
    podeModerar ? listModerationQueue().catch(() => []) : Promise.resolve([]),
    podeModerar ? listDenuncias("pendente").catch(() => []) : Promise.resolve([]),
    podeUtilizadores ? listUtilizadores({ limite: 50 }).catch(() => []) : Promise.resolve([]),
    getUserStats(user.id).catch(() => ({ total_imoveis: 0 })),
  ]);

  // Perfil + contadores para a sidebar de ADMIN (papel staff tem prioridade).
  const profile = await getProfile(user.id).catch(() => null);
  const baseContadores = await getResumoContadores(user.id).catch(() => ({}));
  const profileFinal = profile || {
    ...(user || {}),
    tipo: user?.tipo || "comprador",
    papel: user?.papel || "comprador",
    is_admin: user?.papel === "administrador" || Boolean(user?.is_superuser),
    is_staff: ["administrador", "moderador", "gestor_comercial", "suporte"].includes(user?.papel || ""),
    is_anunciante: user?.tipo === "anunciante",
    get_tipo_display: "Administrador",
    nome: user?.nome || user?.username || "Utilizador",
  };
  const contadores = {
    ...(baseContadores || {}),
    fila_moderacao: fila.length,
    denuncias_pendentes: denuncias.length,
  };

  return (
    <DashboardLayout user={user} profile={profileFinal} contadores={contadores} active="admin" pageTitle="Backoffice">
      <div className="dashboard-page-heading dashboard-filter-heading">
        <h1 className="dashboard-page-title">Backoffice</h1>
        <span className="chip">
          <i className="ph ph-shield-check" aria-hidden="true"></i> {user.papel}
        </span>
      </div>

      <p className="text-sm text-muted">
        Utilizador: <strong>{user.nome}</strong> · Papel: <strong>{user.papel}</strong>
      </p>

      <section className="card px-5 py-4" style={{ marginTop: "1rem" }}>
        <h2 className="font-bold">Resumo</h2>
        <ul className="text-sm" style={{ marginTop: ".5rem" }}>
          <li>Total de imóveis teus (estatísticas): {stats.total_imoveis}</li>
          <li>Em fila de moderação: {fila.length}</li>
          <li>Denúncias pendentes: {denuncias.length}</li>
          {podeUtilizadores && <li>Utilizadores (top 50): {utilizadores.length}</li>}
        </ul>
      </section>

      {podeModerar && (
        <section id="moderacao" className="card px-5 py-4" style={{ marginTop: "1rem" }}>
          <h2 className="font-bold">Fila de moderação (F02)</h2>
          <ModeracaoClient filaInicial={fila} />
        </section>
      )}

      {podeModerar && (
        <section id="denuncias" className="card px-5 py-4" style={{ marginTop: "1rem" }}>
          <h2 className="font-bold">Denúncias pendentes</h2>
          {denuncias.length ? (
            <ul className="text-sm" style={{ marginTop: ".5rem" }}>
              {denuncias.slice(0, 20).map((d) => (
                <li key={d.$id || d.id}>
                  {d.motivo || d.tipo || "Denúncia"} — {d.estado || "pendente"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted" style={{ marginTop: ".5rem" }}>Sem denúncias pendentes.</p>
          )}
        </section>
      )}

      {podeUtilizadores && (
        <section id="utilizadores" className="card px-5 py-4" style={{ marginTop: "1rem" }}>
          <h2 className="font-bold">Utilizadores</h2>
          <p className="text-sm text-muted">
            Gestão de papéis e suspensões via <code>/api/admin/utilizadores</code> (apenas administrador).
          </p>
          <ul className="text-sm" style={{ marginTop: ".5rem" }}>
            {utilizadores.slice(0, 20).map((u) => (
              <li key={u.id}>
                {u.nome} — {u.papel} {u.suspenso ? "(suspenso)" : ""}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!podeModerar && (
        <p className="text-sm text-muted" style={{ marginTop: "1rem" }}>
          A tua conta tem acesso de leitura ao backoffice. As acções de moderação requerem papel moderador ou administrador.
        </p>
      )}
    </DashboardLayout>
  );
}
