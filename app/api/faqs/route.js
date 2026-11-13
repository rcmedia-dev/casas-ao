import { NextResponse } from "next/server";
import { listFaqs } from "../../../src/lib/db.js";

export async function GET() {
  try {
    const faqs = await listFaqs();
    return NextResponse.json({ total: faqs.length, faqs });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
