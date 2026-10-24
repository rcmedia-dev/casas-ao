/* Centro de notificações do painel (via localStorage — demo) */
export const NOTIFS_KEY = "casas-notifs";

function idNotif() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "ntf_" + crypto.randomUUID().slice(0, 8);
  }
  return "ntf_" + Math.random().toString(36).slice(2, 10);
}

export function addNotificacao(para, texto, icone = "•") {
  if (typeof window === "undefined") return null;
  const alvo = (para || "").toLowerCase();
  if (!alvo) return null;
  const notif = {
    id: idNotif(),
    para: alvo,
    texto: String(texto),
    icone,
    lida: false,
    ts: Date.now(),
  };
  let todas = [];
  try {
    const raw = window.localStorage.getItem(NOTIFS_KEY);
    todas = JSON.parse(raw || "[]");
  } catch {
    todas = [];
  }
  if (!Array.isArray(todas)) todas = [];
  todas = todas.filter((n) => n.para === alvo).slice(0, 30);
  todas.push(notif);
  window.localStorage.setItem(NOTIFS_KEY, JSON.stringify(todas));
  return notif;
}

export function notificacoesDe(email) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(NOTIFS_KEY);
    const todas = JSON.parse(raw || "[]");
    const alvo = (email || "").toLowerCase();
    return Array.isArray(todas) ? todas.filter((n) => n.para === alvo).slice(-30).reverse() : [];
  } catch {
    return [];
  }
}

export function naoLidasConta(email) {
  return notificacoesDe(email).filter((n) => !n.lida).length;
}

export function marcarTodasLidas(email) {
  if (typeof window === "undefined") return;
  const alvo = (email || "").toLowerCase();
  try {
    const todas = JSON.parse(window.localStorage.getItem(NOTIFS_KEY) || "[]");
    for (const n of todas) if (n.para === alvo) n.lida = true;
    window.localStorage.setItem(NOTIFS_KEY, JSON.stringify(todas));
  } catch {
    /* segue */
  }
}
