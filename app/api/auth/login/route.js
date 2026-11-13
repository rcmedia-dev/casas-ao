import { NextResponse } from "next/server";
import { authenticateUser } from "../../../../src/lib/db.js";
import { setSessionUser } from "../../../../src/lib/session.js";

export async function POST(request) {
  try {
    const { identifier, email, username, password } = await request.json();
    const idVal = identifier || email || username;
    if (!idVal || !password) {
      return NextResponse.json({ error: "Preencha utilizador/email e palavra-passe" }, { status: 400 });
    }

    const user = await authenticateUser(idVal, password);
    if (!user) {
      return NextResponse.json({ error: "Credenciais inválidas" }, { status: 401 });
    }

    await setSessionUser(user);
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
