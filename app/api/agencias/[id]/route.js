import { NextResponse } from "next/server";
import { getAgencyById } from "../../../../src/lib/db.js";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const agencia = await getAgencyById(id);
    if (!agencia) {
      return NextResponse.json({ error: "Agência não encontrada" }, { status: 404 });
    }
    return NextResponse.json(agencia);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
