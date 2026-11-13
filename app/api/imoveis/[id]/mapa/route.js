import { NextResponse } from "next/server";
import { getRowById } from "../../../../../src/lib/db.js";

const cache = new Map();

async function lookupCoordinates(local) {
  const query = new URLSearchParams({
    format: "jsonv2",
    limit: "1",
    countrycodes: "ao",
    q: local,
  });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${query}`, {
    headers: {
      "User-Agent": "CasaViva/1.0 (property map; https://casaviva.ao)",
      "Accept-Language": "pt",
    },
    signal: AbortSignal.timeout(4000),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const results = await res.json();
  if (!Array.isArray(results) || results.length === 0) return null;
  return { lat: Number(results[0].lat), lon: Number(results[0].lon) };
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const numId = Number(id);
    const row = numId ? await getRowById("properties", numId) : null;
    if (!row) {
      return NextResponse.json({ error: "Imóvel não disponível." }, { status: 404 });
    }

    const local = row.local || "";
    const key = local.toLowerCase();
    let entry = cache.get(key);
    if (!entry || entry.expires < Date.now()) {
      let coordinates = null;
      try {
        coordinates = await lookupCoordinates(local);
      } catch {}
      entry = {
        coordinates,
        expires: Date.now() + (coordinates ? 30 * 24 * 60 * 60 * 1000 : 5 * 60 * 1000),
      };
      cache.set(key, entry);
    }

    return NextResponse.json({ coordinates: entry.coordinates, label: local });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
