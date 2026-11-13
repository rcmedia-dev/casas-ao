import { NextResponse } from "next/server";
import { toggleFavorite, isFavorite } from "../../../../../src/lib/db.js";
import { getSessionUser } from "../../../../../src/lib/session.js";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Requer autenticação" }, { status: 401 });
    }
    const result = await toggleFavorite(user.id, id);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ favorited: false });
    }
    const favorited = await isFavorite(user.id, id);
    return NextResponse.json({ favorited });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
