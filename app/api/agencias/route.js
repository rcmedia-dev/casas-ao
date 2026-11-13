import { NextResponse } from "next/server";
import { listAgencies } from "../../../src/lib/db.js";

export async function GET() {
  try {
    const agencias = await listAgencies();
    return NextResponse.json({ total: agencias.length, agencias });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
