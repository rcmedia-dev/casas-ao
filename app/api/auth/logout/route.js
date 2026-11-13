import { NextResponse } from "next/server";
import { clearSession } from "../../../../src/lib/session.js";

export async function POST() {
  await clearSession();
  return NextResponse.json({ success: true });
}
