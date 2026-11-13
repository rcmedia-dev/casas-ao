/* Autenticação do casas.ao: backend nativo Next.js + SQLite com fallback/cache em localStorage */
export const USER_KEY = "casas-user";
export const CONTAS_KEY = "casas-contas";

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

export async function loginApi({ identifier, password }) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Erro ao entrar");
  }
  saveLocalUser(data.user);
  return data.user;
}

export async function registerApi({ username, email, password, tipo, nome, telefone }) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password, tipo, nome, telefone }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Erro ao criar conta");
  }
  saveLocalUser(data.user);
  return data.user;
}

export async function logoutApi() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {}
  clearLocalUser();
}

export async function syncSession() {
  try {
    const res = await fetch("/api/auth/me");
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        saveLocalUser(data.user);
        return data.user;
      }
      clearLocalUser();
      return null;
    }
    if (res.status === 401 || res.status === 403) {
      clearLocalUser();
      return null;
    }
  } catch {}
  return readLocalUser();
}

// Fallback compatibility helpers
export function readContas() {
  return [];
}
export function findConta(email) {
  return null;
}
export function saveConta(conta) {}
