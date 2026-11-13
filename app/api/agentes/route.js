import { NextResponse } from "next/server";
import { listAgents } from "../../../src/lib/db.js";

export async function GET() {
  try {
    const agentes = await listAgents();
    return NextResponse.json({ total: agentes.length, agentes });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
