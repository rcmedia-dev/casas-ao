import { NextResponse } from "next/server";
import { createLead } from "../../../../../src/lib/db.js";
import { getSessionUser } from "../../../../../src/lib/session.js";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    const data = await request.json();

    const leadId = await createLead({
      imovel_id: id,
      nome: data.nome || (user ? user.nome : "Visitante"),
      email: data.email || (user ? user.email : ""),
      telefone: data.telefone || (user ? user.telefone : ""),
      mensagem: data.mensagem || "",
      origem: data.origem || "detalhe_imovel",
      user_id: user ? user.id : null,
    });

    return NextResponse.json({ success: true, leadId });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
