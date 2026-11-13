import { NextResponse } from "next/server";
import { subscribeNewsletter } from "../../../src/lib/db.js";

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email obrigatório" }, { status: 400 });
    }
    const success = await subscribeNewsletter(email);
    return NextResponse.json({ success });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
