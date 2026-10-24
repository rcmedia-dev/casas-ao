/* Equipa da conta profissional (via localStorage — demo) */
export const EQUIPA_KEY = "casas-equipa";

function idMembro() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "eq_" + crypto.randomUUID().slice(0, 8);
  }
  return "eq_" + Math.random().toString(36).slice(2, 10);
}

const PAPEL = ["Corretor", "Gestor", "Assistente"];

export function equipaDe(email) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(EQUIPA_KEY);
    const todas = JSON.parse(raw || "[]");
    const alvo = (email || "").toLowerCase();
    return Array.isArray(todas) ? todas.filter((m) => m.dono === alvo) : [];
  } catch {
    return [];
  }
}

export function addMembro(dono, nome, email, papel) {
  if (typeof window === "undefined") return null;
  const membro = {
    id: idMembro(),
    dono: (dono || "").toLowerCase(),
    nome: String(nome || "").trim(),
    email: String(email || "").trim().toLowerCase(),
    papel: PAPEL.includes(papel) ? papel : "Corretor",
    estado: "Ativo",
    desde: Date.now(),
  };
  let todas = [];
  try {
    todas = JSON.parse(window.localStorage.getItem(EQUIPA_KEY) || "[]");
  } catch {
    todas = [];
  }
  todas.push(membro);
  window.localStorage.setItem(EQUIPA_KEY, JSON.stringify(todas));
  return membro;
}

export function removerMembro(id) {
  if (typeof window === "undefined") return;
  try {
    const todas = JSON.parse(window.localStorage.getItem(EQUIPA_KEY) || "[]");
    window.localStorage.setItem(EQUIPA_KEY, JSON.stringify(todas.filter((m) => m.id !== id)));
  } catch {
    /* segue */
  }
}
