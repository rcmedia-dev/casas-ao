import { NextResponse } from "next/server";
import { registerUser } from "../../../../src/lib/db.js";
import { setSessionUser } from "../../../../src/lib/session.js";

export async function POST(request) {
  try {
    const data = await request.json();
    const { username, email, password, tipo, telefone, nome, first_name, last_name } = data;

    if (!email || !password) {
      return NextResponse.json({ error: "Email e palavra-passe são obrigatórios" }, { status: 400 });
    }

    const finalUsername = username || email.split("@")[0] + "_" + Math.floor(Math.random() * 1000);
    const names = (nome || "").split(" ");
    const fName = first_name || names[0] || "";
    const lName = last_name || names.slice(1).join(" ") || "";

    const user = await registerUser({
      username: finalUsername,
      email,
      password,
      tipo: tipo || "comprador",
      telefone: telefone || "",
      first_name: fName,
      last_name: lName,
    });

    await setSessionUser(user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
