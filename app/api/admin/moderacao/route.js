import { NextResponse } from "next/server";
import { exigirPapel, PAPEIS_MODERACAO, ErroAutorizacao } from "../../../../src/lib/permissoes.js";
import { listModerationQueue, moderarImovel } from "../../../../src/lib/db.js";

export async function GET() {
  try {
    await exigirPapel(PAPEIS_MODERACAO);
    const fila = await listModerationQueue();
    return NextResponse.json({ total: fila.length, fila });
  } catch (err) {
    if (err instanceof ErroAutorizacao) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await exigirPapel(PAPEIS_MODERACAO);
    const data = await request.json();
    const atualizado = await moderarImovel(data.imovel_id ?? data.id, {
      acao: data.acao,
      nota: data.nota || "",
      motivo: data.motivo || "outro",
      destaque: data.destaque,
      moderadorId: user.id,
    });
    if (!atualizado) return NextResponse.json({ error: "Imóvel não encontrado" }, { status: 404 });
    return NextResponse.json({ success: true, imovel: atualizado });
  } catch (err) {
    if (err instanceof ErroAutorizacao) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
