import { NextResponse } from "next/server";
import { listPosts } from "../../../src/lib/db.js";

export async function GET() {
  try {
    const posts = await listPosts();
    return NextResponse.json({ total: posts.length, posts });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
