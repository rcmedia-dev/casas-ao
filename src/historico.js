/* Histórico de imóveis vistos (chave escrita ao abrir a página do imóvel) */
export const VISTOS_KEY = "ca-vistos";

export function registarVisto(id) {
  if (typeof window === "undefined") return;
  try {
    const lista = JSON.parse(window.localStorage.getItem(VISTOS_KEY) || "[]");
    const limpos = (Array.isArray(lista) ? lista : []).filter((x) => x.id !== id);
    limpos.push({ id, ts: Date.now() });
    window.localStorage.setItem(VISTOS_KEY, JSON.stringify(limpos.slice(-20)));
  } catch {
    /* segue */
  }
}

export function idsVistos() {
  if (typeof window === "undefined") return [];
  try {
    const lista = JSON.parse(window.localStorage.getItem(VISTOS_KEY) || "[]");
    return (Array.isArray(lista) ? lista : []).map((x) => x.id);
  } catch {
    return [];
  }
}
