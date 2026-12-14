import { NextResponse } from "next/server";
import { exigirPapel, ErroAutorizacao } from "../../../../src/lib/permissoes.js";
import { listUtilizadores, definirPapelUtilizador, suspenderUtilizador } from "../../../../src/lib/db.js";

export async function GET(request) {
  try {
    await exigirPapel(["administrador"]);
    const { searchParams } = new URL(request.url);
    const utilizadores = await listUtilizadores({ papel: searchParams.get("papel") || "" });
    return NextResponse.json({ total: utilizadores.length, utilizadores });
  } catch (err) {
    if (err instanceof ErroAutorizacao) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const actor = await exigirPapel(["administrador"]);
    const data = await request.json();
    const alvo = data.user_id ?? data.id;
    if (!alvo) return NextResponse.json({ error: "user_id em falta" }, { status: 400 });
    if (String(alvo) === String(actor.id) && data.acao === "suspender_utilizador")
      return NextResponse.json({ error: "Não podes suspender a tua própria conta." }, { status: 400 });

    let user = null;
    if (data.acao === "definir_papel") user = await definirPapelUtilizador(alvo, data.papel);
    else if (data.acao === "suspender_utilizador") user = await suspenderUtilizador(alvo, true);
    else if (data.acao === "repor_utilizador") user = await suspenderUtilizador(alvo, false);
    else return NextResponse.json({ error: "Ação desconhecida." }, { status: 400 });

    if (!user) return NextResponse.json({ error: "Utilizador não encontrado" }, { status: 404 });
    return NextResponse.json({ success: true, user });
  } catch (err) {
    if (err instanceof ErroAutorizacao) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
