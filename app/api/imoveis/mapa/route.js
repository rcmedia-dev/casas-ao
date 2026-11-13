import { NextResponse } from "next/server";
import { getGeocache, getRowById, queryProperties, setGeocache } from "../../../../src/lib/db.js";
import { parseImoveisOptions, resolveLocalNames } from "../../../../src/lib/imoveis-options.js";

/**
 * Coordenadas dos resultados para o mapa (espec. funcional §3.3).
 * GET /api/imoveis/mapa?ids=1,2,3 — subconjunto por ids
 * GET /api/imoveis/mapa?categoria=...&tipo=... — com os mesmos filtros de pesquisa
 * Geocodifica via Nominatim apenas localizações sem cache, com cache
 * persistente na tabela geocache (máx. 4 pedidos externos por chamada).
 */
const MAX_LOOKUP_POR_PEDIDO = 4;

async function lookupCoordinates(local) {
  const query = new URLSearchParams({
    format: "jsonv2",
    limit: "1",
    countrycodes: "ao",
    q: local,
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${query}`, {
    headers: {
      "User-Agent": "casas.ao/1.0 (results map; https://casas.ao)",
      "Accept-Language": "pt",
    },
    signal: AbortSignal.timeout(4000),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const results = await res.json();
  if (!Array.isArray(results) || results.length === 0) return null;
  return { lat: Number(results[0].lat), lng: Number(results[0].lon) };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsRaw = searchParams.get("ids");

    let rows;
    if (idsRaw) {
      const ids = idsRaw.split(",").map((s) => Number(s.trim())).filter(Boolean);
      if (ids.length === 0) return NextResponse.json({ imoveis: [] });
      const encontrados = await Promise.all(ids.map((id) => getRowById("properties", id)));
      rows = encontrados
        .filter((r) => r && (r.estado || "publicado") === "publicado")
        .map((r) => ({ id: Number(r.$id), titulo: r.titulo, local: r.local, preco: r.preco, tipo: r.tipo }));
    } else {
      const options = parseImoveisOptions(searchParams);
      options.localNames = await resolveLocalNames(searchParams);
      options.limit = 200;
      delete options.offset;
      rows = (await queryProperties(options)).imoveis.map((p) => ({
        id: p.numeric_id,
        titulo: p.titulo,
        local: p.local,
        preco: p.preco,
        tipo: p.tipo,
      }));
    }

    // Coordenadas por localização única, com cache persistente
    const falhasRecentes = new Set();
    const porLocal = new Map();
    let lookups = 0;
    for (const item of rows) {
      const chave = String(item.local || "").toLowerCase();
      if (!chave || porLocal.has(chave)) continue;
      const cached = await getGeocache(chave);
      const idadeMin = cached
        ? (Date.now() - new Date(String(cached.criado_em)).getTime()) / 60000
        : Infinity;
      if (cached && cached.lat != null) {
        porLocal.set(chave, { lat: cached.lat, lng: cached.lng });
      } else if (cached && cached.lat == null && idadeMin < 60) {
        falhasRecentes.add(chave);
      } else if (lookups < MAX_LOOKUP_POR_PEDIDO) {
        lookups++;
        let coords = null;
        try {
          coords = await lookupCoordinates(item.local || "");
        } catch {}
        if (coords) {
          await setGeocache(chave, coords.lat, coords.lng);
          porLocal.set(chave, coords);
        } else {
          await setGeocache(chave, null, null);
          falhasRecentes.add(chave);
        }
      }
    }

    const resultado = rows.map((p) => {
      const coords = porLocal.get(String(p.local || "").toLowerCase()) || null;
      return {
        id: p.id,
        titulo: p.titulo,
        local: p.local,
        preco: Number(p.preco) || 0,
        tipo: p.tipo,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
      };
    });

    return NextResponse.json({
      imoveis: resultado,
      pendentes: resultado.filter((p) => p.lat == null).length,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
