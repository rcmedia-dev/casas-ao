import { NextResponse } from "next/server";
import { getSessionUser } from "../../../src/lib/session.js";
import { pedirVisita, listVisitasDoUtilizador, atualizarVisita, criarBloqueioAgenda, getRowById } from "../../../src/lib/db.js";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const visitas = await listVisitasDoUtilizador(user.id);
    return NextResponse.json({ total: visitas.length, visitas });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const data = await request.json();

    if (data.acao === "bloquear_agenda") {
      if (!data.de || !data.ate) return NextResponse.json({ error: "de/ate em falta" }, { status: 400 });
      const bloqueio = await criarBloqueioAgenda(user.id, { de: data.de, ate: data.ate, motivo: data.motivo || "" });
      return NextResponse.json({ success: true, bloqueio }, { status: 201 });
    }

    if (!data.imovel_id || !data.inicio || !data.fim)
      return NextResponse.json({ error: "imovel_id, inicio e fim são obrigatórios" }, { status: 400 });

    const prop = data.imovel_id ? await getRowById("properties", Number(data.imovel_id)).catch(() => null) : null;
    const visita = await pedirVisita({
      imovel_id: data.imovel_id,
      comprador_id: user.id,
      agente_id: data.agente_id || prop?.agent_id || "",
      lead_id: data.lead_id || "",
      inicio: data.inicio,
      fim: data.fim,
      nota: data.nota || "",
    });
    return NextResponse.json({ success: true, visita }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function PATCH(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const data = await request.json();
    const visita = await atualizarVisita(data.id, data.estado, user.id, { motivo: data.motivo || "" });
    if (!visita) return NextResponse.json({ error: "Visita não encontrada ou sem autorização" }, { status: 404 });
    return NextResponse.json({ success: true, visita });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
