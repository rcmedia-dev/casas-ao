/**
 * Guardas de papel para rotas API e páginas de servidor.
 * Uso: const user = await exigirPapel(["administrador", "moderador"]);
 * Lança { status, message } — as rotas traduzem para NextResponse.
 */
import { getSessionUser, temPapel, papelDoUtilizador } from "./session.js";

export class ErroAutorizacao extends Error {
  constructor(mensagem, status = 403) {
    super(mensagem);
    this.status = status;
  }
}

export async function exigirAutenticado() {
  const user = await getSessionUser();
  if (!user) throw new ErroAutorizacao("Não autenticado", 401);
  if (user.suspenso) throw new ErroAutorizacao("Conta suspensa", 403);
  return user;
}

/** Exige um dos papéis. Devolve o utilizador da sessão. Papel é lido da BD (getSessionUser), nunca do payload. */
export async function exigirPapel(papeis) {
  const user = await exigirAutenticado();
  if (!temPapel(user, papeis)) {
    throw new ErroAutorizacao(
      `Acesso recusado: requer papel ${papeis.join(" ou ")} (atual: ${papelDoUtilizador(user)}).`,
      403
    );
  }
  return user;
}

export const PAPEIS_MODERACAO = ["administrador", "moderador"];
export const PAPEIS_GESTAO = ["administrador", "gestor_comercial"];
export const PAPEIS_STAFF = ["administrador", "moderador", "gestor_comercial", "suporte"];
