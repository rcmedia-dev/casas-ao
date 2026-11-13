import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../src/lib/session.js";
import { getUserFavorites } from "../../../../src/lib/db.js";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const favoritos = await getUserFavorites(user.id);
    return NextResponse.json({ total: favoritos.length, favoritos });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
