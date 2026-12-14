import { NextResponse } from "next/server";
import { processarNotificacoes, executarAlertas, gerarLembretesVisitas, sinalizarLeadsParados } from "../../../../src/lib/db.js";

/**
 * Worker chamado por agendador externo (decisão do plano §6).
 * Protegido por CRON_SECRET: header x-cron-secret ou ?secret=.
 * Sem CRON_SECRET definido apenas aceita em desenvolvimento local.
 */
function autorizado(request) {
  const segredo = process.env.CRON_SECRET || "";
  if (!segredo) return process.env.NODE_ENV !== "production";
  const header = request.headers.get("x-cron-secret") || "";
  const { searchParams } = new URL(request.url);
  return header === segredo || searchParams.get("secret") === segredo;
}

export async function POST(request) {
  if (!autorizado(request)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  try {
    const [notificacoes, alertas, lembretes, leads] = await Promise.all([
      processarNotificacoes().catch((e) => ({ erro: e.message })),
      executarAlertas().catch((e) => ({ erro: e.message })),
      gerarLembretesVisitas().catch((e) => ({ erro: e.message })),
      sinalizarLeadsParados().catch((e) => ({ erro: e.message })),
    ]);
    return NextResponse.json({ success: true, notificacoes, alertas, lembretes, leads });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(request) {
  return POST(request);
}
