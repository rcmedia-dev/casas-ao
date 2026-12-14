import { NextResponse } from "next/server";
import { exigirPapel, PAPEIS_MODERACAO, ErroAutorizacao } from "../../../../src/lib/permissoes.js";
import { listDenuncias, resolverDenuncia, moderarImovel } from "../../../../src/lib/db.js";

export async function GET(request) {
  try {
    await exigirPapel(PAPEIS_MODERACAO);
    const { searchParams } = new URL(request.url);
    const denuncias = await listDenuncias(searchParams.get("estado") || "");
    return NextResponse.json({ total: denuncias.length, denuncias });
  } catch (err) {
    if (err instanceof ErroAutorizacao) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await exigirPapel(PAPEIS_MODERACAO);
    const data = await request.json();
    const denuncia = await resolverDenuncia(data.id, { decisao: data.decisao || "", estado: data.estado || "resolvida" });
    if (!denuncia) return NextResponse.json({ error: "Denúncia não encontrada" }, { status: 404 });
    if (data.suspender_imovel && denuncia.imovel_id) {
      await moderarImovel(denuncia.imovel_id, { acao: "suspender", nota: data.decisao || "Denúncia", moderadorId: user.id }).catch(() => {});
    }
    return NextResponse.json({ success: true, denuncia });
  } catch (err) {
    if (err instanceof ErroAutorizacao) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
