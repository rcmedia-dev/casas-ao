import { NextResponse } from "next/server";
import { getAgentById } from "../../../../src/lib/db.js";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const agente = await getAgentById(id);
    if (!agente) {
      return NextResponse.json({ error: "Agente não encontrado" }, { status: 404 });
    }
    return NextResponse.json(agente);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
