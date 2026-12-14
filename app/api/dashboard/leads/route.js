import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../src/lib/session.js";
import { listLeadsForUser, markLeadTreated, updateLeadEstado, getLeadMetrics } from "../../../../src/lib/db.js";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const leads = await listLeadsForUser(user.id);
    return NextResponse.json({ total: leads.length, leads });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const { leadId, estado, imovel_id } = await request.json();
    if (imovel_id && !leadId) {
      const metricas = await getLeadMetrics(imovel_id);
      return NextResponse.json({ metricas });
    }
    if (estado) {
      const lead = await updateLeadEstado(leadId, estado, user.id);
      if (!lead) return NextResponse.json({ error: "Lead não encontrado ou sem autorização" }, { status: 404 });
      return NextResponse.json({ success: true, lead });
    }
    await markLeadTreated(leadId, user.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
