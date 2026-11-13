/* Mensagens comprador↔anunciante (via localStorage — demo; auto-resposta simulada) */
export const MSGS_KEY = "casas-msgs";

const AUTO_REPLIA_GRATUIDADE = "Obrigado pelo contacto! Confirmo a disponibilidade do imóvel. Quando preferes passar a ver?";

export function idThread() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "thr_" + crypto.randomUUID().slice(0, 8);
  }
  return "thr_" + Math.random().toString(36).slice(2, 10);
}

export function readThreads() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MSGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeThreads(todos) {
  window.localStorage.setItem(MSGS_KEY, JSON.stringify(todos));
}

/* Threads do user (comprador ou anunciante) */
export function threadsDe(email) {
  const alvo = (email || "").toLowerCase();
  return readThreads().filter(
    (t) => t.comprador?.email?.toLowerCase() === alvo || t.anunciante?.email?.toLowerCase() === alvo
  );
}

/* Conversas com mensagens novas para quem lê (não enviou a última nem já leu) */
export function threadsNaoLidasDe(email) {
  const alvo = (email || "").toLowerCase();
  return threadsDe(email).filter((t) => {
    const ultima = t.msgs[t.msgs.length - 1];
    if (!ultima) return false;
    if ((ultima.deEmail || "").toLowerCase() === alvo) return false;
    if (!t.lidoPor) return alvo !== t.comprador.email.toLowerCase();
    return !t.lidoPor.includes(alvo);
  });
}

/* Nova conversa: comprador envia primeira mensagem; o anunciante responde na hora (demo) */
export function criarThread({ imovel, comprador, anunciante, texto }) {
  if (typeof window === "undefined") return null;
  const agora = Date.now();
  const thread = {
    id: idThread(),
    imovel,
    comprador,
    anunciante,
    criadoPor: comprador.email.toLowerCase(),
    lidoPor: [],
    msgs: [
      { de: "comprador", deEmail: comprador.email, texto: String(texto || "").trim(), ts: agora },
      { de: "anunciante", deEmail: anunciante.email, texto: AUTO_REPLIA_GRATUIDADE, ts: agora + 1000, auto: true },
    ],
  };
  writeThreads([...readThreads(), thread]);
  return thread;
}

export function threadDeLead({ lead, anunciante }) {
  if (typeof window === "undefined") return null;
  const leadId = String(lead?.id || "");
  const emailComprador = String(lead?.email || "").trim().toLowerCase();
  const emailAnunciante = String(anunciante?.email || "").trim().toLowerCase();
  if (!leadId || !emailComprador || !emailAnunciante) return null;

  const threads = readThreads();
  const existente = threads.find((thread) => String(thread.leadId || "") === leadId);
  if (existente) return existente;

  const timestamp = new Date(lead.criado_em).getTime() || Date.now();
  const thread = {
    id: idThread(),
    leadId,
    imovel: lead.imovel ? { id: lead.imovel.id, titulo: lead.imovel.titulo } : null,
    comprador: { email: emailComprador, nome: lead.nome || emailComprador },
    anunciante: { email: emailAnunciante, nome: anunciante.nome || emailAnunciante },
    criadoPor: emailComprador,
    lidoPor: [],
    msgs: lead.mensagem ? [{ de: "comprador", deEmail: emailComprador, texto: lead.mensagem, ts: timestamp }] : [],
  };
  writeThreads([...threads, thread]);
  return thread;
}

export function responder(threadId, papel, email, texto) {
  if (typeof window === "undefined") return null;
  const todos = readThreads();
  const t = todos.find((x) => x.id === threadId);
  if (!t) return null;
  t.msgs.push({ de: papel, deEmail: email, texto: String(texto || "").trim(), ts: Date.now() });
  writeThreads(todos);
  return t;
}

export function marcarLida(threadId, email) {
  if (typeof window === "undefined") return;
  const todos = readThreads();
  const t = todos.find((x) => x.id === threadId);
  if (!t) return;
  t.lidoPor = t.lidoPor || [];
  if (!t.lidoPor.includes(email.toLowerCase())) t.lidoPor.push(email.toLowerCase());
  writeThreads(todos);
}
