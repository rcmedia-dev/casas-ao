import { NextResponse } from "next/server";
import { createLead } from "../../../src/lib/db.js";
import { getSessionUser } from "../../../src/lib/session.js";

export async function POST(request) {
  try {
    const user = await getSessionUser();
    const data = await request.json();
    if (!data.nome || !data.email || !data.mensagem) {
      return NextResponse.json({ error: "Preencha nome, email e mensagem." }, { status: 400 });
    }
    const leadId = await createLead({
      imovel_id: null,
      nome: data.nome,
      email: data.email,
      telefone: data.telefone || "",
      mensagem: data.mensagem,
      origem: "contacto",
      user_id: user ? user.id : null,
    });
    return NextResponse.json({ success: true, leadId });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
