import { NextResponse } from "next/server";
import { createLeadMessage, listLeadMessages } from "../../../../../../src/lib/db.js";
import { getSessionUser } from "../../../../../../src/lib/session.js";

export async function GET(_request, { params }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });

  const { leadId } = await params;
  try {
    const messages = await listLeadMessages(leadId, user.id);
    if (messages === null) return NextResponse.json({ error: "Conversa não encontrada." }, { status: 404 });
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Falha ao carregar mensagens do lead:", error);
    return NextResponse.json({ error: "Não foi possível carregar a conversa." }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });

  const { leadId } = await params;
  try {
    const data = await request.json();
    const body = String(data.body || "").trim();
    if (!body) return NextResponse.json({ error: "Escreva uma mensagem." }, { status: 400 });
    if (body.length > 4000) return NextResponse.json({ error: "A mensagem excede o limite de 4000 caracteres." }, { status: 400 });

    const message = await createLeadMessage({
      leadId,
      userId: user.id,
      email: user.email,
      nome: user.nome || user.username,
      body,
    });
    if (!message) return NextResponse.json({ error: "Conversa não encontrada." }, { status: 404 });
    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("Falha ao enviar mensagem do lead:", error);
    return NextResponse.json({ error: "Não foi possível enviar a mensagem." }, { status: 500 });
  }
}