import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../../src/lib/session.js";
import { criarDenuncia } from "../../../../../src/lib/db.js";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    const data = await request.json().catch(() => ({}));
    const denuncia = await criarDenuncia({ imovel_id: id, autor_id: user ? user.id : "", motivo: data.motivo || "" });
    return NextResponse.json({ success: true, denuncia }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
