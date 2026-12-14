import { NextResponse } from "next/server";
import { getSessionUser } from "../../../src/lib/session.js";
import { createSavedSearch, listSavedSearches, desativarPesquisaPorToken } from "../../../src/lib/db.js";

// Descadastro sem login (spec F04): GET ?token=...
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token") || "";
    if (token) {
      const ok = await desativarPesquisaPorToken(token);
      return NextResponse.json({ success: ok, mensagem: ok ? "Alertas desativados." : "Token inválido." }, { status: ok ? 200 : 404 });
    }
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const pesquisas = await listSavedSearches(user.id);
    return NextResponse.json({ total: pesquisas.length, pesquisas });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const data = await request.json();
    const pesquisa = await createSavedSearch(user.id, {
      filtros: data.filtros || {},
      canal: data.canal || "email",
      frequencia: data.frequencia || "diaria",
    });
    return NextResponse.json({ success: true, pesquisa: { id: pesquisa.id, token_descadastro: pesquisa.token_descadastro } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    const { id } = await request.json().catch(() => ({}));
    const { deleteSavedSearch } = await import("../../../src/lib/db.js");
    const ok = await deleteSavedSearch(id, user.id);
    return NextResponse.json({ success: ok }, { status: ok ? 200 : 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
