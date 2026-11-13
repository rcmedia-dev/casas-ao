import { NextResponse } from "next/server";
import { getSessionUser } from "../../../../src/lib/session.js";
import { updateUserProfile } from "../../../../src/lib/db.js";

export async function GET() {
  try {
    const user = await getSessionUser();
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    const data = await request.json();
    const updated = await updateUserProfile(user.id, data);
    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
