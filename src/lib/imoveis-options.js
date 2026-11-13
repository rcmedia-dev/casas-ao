/**
 * Tradução dos query params de pesquisa → options de queryProperties.
 * Partilhado por /api/imoveis e /api/imoveis/mapa (espec. §3.1–§3.3).
 */
import { localNamesForLocation } from "./db.js";

export function parseImoveisOptions(searchParams) {
  const comodidadesRaw = searchParams.get("comodidades");
  return {
    tipo: searchParams.get("tipo"),
    transacao: searchParams.get("transacao"),
    q: searchParams.get("q"),
    local: searchParams.get("local") || searchParams.get("localizacao"),
    categoria: searchParams.get("categoria"),
    quartos: searchParams.get("quartos"),
    wc: searchParams.get("wc"),
    precoMin: searchParams.get("precoMin") || searchParams.get("preco_min"),
    precoMax: searchParams.get("precoMax") || searchParams.get("preco_max"),
    areaMin: searchParams.get("areaMin") || searchParams.get("area_min"),
    areaMax: searchParams.get("areaMax") || searchParams.get("area_max"),
    comodidades: comodidadesRaw ? comodidadesRaw.split(",").filter(Boolean) : undefined,
    estacionamento: searchParams.has("estacionamento") ? searchParams.get("estacionamento") === "true" : undefined,
    conservacao: searchParams.get("conservacao") || undefined,
    mobiliario: searchParams.get("mobiliario") || undefined,
    destaque: searchParams.has("destaque") ? searchParams.get("destaque") === "true" : undefined,
    ordem: searchParams.get("ordem") || searchParams.get("sortBy"),
    limit: searchParams.get("limit"),
    offset: searchParams.get("offset"),
    owner_id: searchParams.get("owner_id"),
  };
}

/** Resolve a localização hierárquica mais específica (bairro > município > província). */
export async function resolveLocalNames(searchParams) {
  for (const key of ["bairro", "municipio", "provincia"]) {
    const valor = searchParams.get(key);
    if (!valor) continue;
    const nomes = await localNamesForLocation(valor);
    if (nomes.length > 0) return nomes;
    // Valor numérico sem correspondência — ignorar
    if (!/^\d+$/.test(valor)) return [valor];
  }
  return undefined;
}
