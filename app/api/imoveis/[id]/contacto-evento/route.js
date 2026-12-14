import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../../src/lib/session.js";
import { registarContactoEvento } from "../../../../../src/lib/db.js";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    const data = await request.json().catch(() => ({}));
    const canal = ["whatsapp", "telefone", "formulario", "visita"].includes(data.canal) ? data.canal : "whatsapp";
    await registarContactoEvento(id, canal, user ? user.id : null);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
