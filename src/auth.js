/* Autenticação local do casas.ao (via localStorage — substituir por backend real depois) */
export const USER_KEY = "casas-user";
export const CONTAS_KEY = "casas-contas";

/* tipo define o modo inicial do painel: "comprador" | "anunciante" (qualquer conta usa os dois) */
export function tipoNormalizado(tipo) {
  return tipo === "anunciante" ? "anunciante" : "comprador";
}

export function readLocalUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.tipo !== "anunciante" && parsed.tipo !== "comprador") parsed.tipo = "comprador";
    return parsed;
  } catch {
    return null;
  }
}

export function isAuthed() {
  return Boolean(readLocalUser());
}

export function saveLocalUser(user) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_KEY, JSON.stringify({ ...user, tipo: tipoNormalizado(user?.tipo) }));
}

export function clearLocalUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USER_KEY);
}

export function readContas() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CONTAS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function findConta(email) {
  const alvo = (email || "").trim().toLowerCase();
  return readContas().find((c) => (c.email || "").toLowerCase() === alvo) || null;
}

export function saveConta(conta) {
  if (typeof window === "undefined") return;
  const contas = readContas().filter((c) => (c.email || "").toLowerCase() !== (conta.email || "").toLowerCase());
  contas.push(conta);
  window.localStorage.setItem(CONTAS_KEY, JSON.stringify(contas));
}
