import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../src/lib/session.js";
import { getUserStats } from "../../../../src/lib/db.js";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const stats = await getUserStats(user.id);
    return NextResponse.json(stats);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
