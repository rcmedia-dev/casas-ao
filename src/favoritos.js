/* Favoritos do comprador: sincronizado com a base de dados SQLite via API + cache local */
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
  return listings.filter((l) => alvos.has(l.id) || alvos.has(String(l.numeric_id)));
}

export async function toggleFavoritoApi(propertyId) {
  const idStr = String(propertyId);
  const res = await fetch(`/api/imoveis/${propertyId}/favorito`, { method: "POST" });

  if (res.status === 401) {
    const erro = new Error("auth");
    erro.code = "AUTH";
    throw erro;
  }
  if (!res.ok) throw new Error("Não foi possível atualizar o favorito.");

  const data = await res.json();
  const ids = idsFavoritos();
  const novosIds = data.favorited
    ? Array.from(new Set([...ids, idStr]))
    : ids.filter((x) => x !== idStr);

  if (typeof window !== "undefined") {
    window.localStorage.setItem(FAVORITOS_KEY, JSON.stringify(novosIds));
  }
  return Boolean(data.favorited);
}

export async function fetchFavoritosApi() {
  try {
    const res = await fetch("/api/dashboard/favoritos");
    if (res.ok) {
      const data = await res.json();
      return data.favoritos || [];
    }
  } catch {}
  return imoveisFavoritosPor(idsFavoritos());
}
