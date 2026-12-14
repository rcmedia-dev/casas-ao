import { NextResponse } from "next/server";
import { getSessionUser } from "../../../src/lib/session.js";
import { listNotificacoes, marcarNotificacaoLida, contarNaoLidas } from "../../../src/lib/db.js";

export async function GET(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const [notificacoes, naoLidas] = await Promise.all([
      listNotificacoes(user.id, { apenasNaoLidas: searchParams.get("nao_lidas") === "1" }),
      contarNaoLidas(user.id),
    ]);
    return NextResponse.json({ total: notificacoes.length, nao_lidas: naoLidas, notificacoes });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const { id } = await request.json();
    const ok = await marcarNotificacaoLida(id, user.id);
    if (!ok) return NextResponse.json({ error: "Notificação não encontrada" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
