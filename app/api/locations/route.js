import { NextResponse } from "next/server";
import { getLocationTree } from "../../../src/lib/db.js";

/**
 * Árvore de localizações (espec. funcional §3.1):
 * província → município → distrito/comuna → bairro → urbanização/centralidade.
 * GET /api/locations[?nivel=provincia]
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const nivel = searchParams.get("nivel");
    const tree = await getLocationTree();

    if (!nivel) {
      return NextResponse.json({ localizacoes: tree });
    }

    // Lista plana de um nível específico
    const flat = [];
    const walk = (nodes) => {
      for (const n of nodes) {
        if (n.nivel === nivel) {
          const { children, ...rest } = n;
          flat.push(rest);
        }
        walk(n.children || []);
      }
    };
    walk(tree);
    return NextResponse.json({ localizacoes: flat });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
