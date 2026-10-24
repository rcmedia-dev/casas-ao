/* Favoritos do comprador (chave partilhada com o ListingGrid — coração nos cards) */
import { listings } from "./data.js";

export const FAVORITOS_KEY = "ca-favs";

export function idsFavoritos() {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(FAVORITOS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function imoveisFavoritosPor(ids) {
  const alvos = new Set(ids);
  return listings.filter((l) => alvos.has(l.id));
}
