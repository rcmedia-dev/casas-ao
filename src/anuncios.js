/* Anúncios locais do anunciante (via localStorage — substituir por backend real depois) */
export const ANUNCIOS_KEY = "casas-anuncios";

const TIPOS = ["Apartamento", "Vivenda", "Moradia", "Terreno", "Loja", "Escritório", "Armazém", "Quinta"];

export function idNovo() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "ans_" + crypto.randomUUID().slice(0, 8);
  }
  return "ans_" + Math.random().toString(36).slice(2, 10);
}

export function readTodosAnuncios() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ANUNCIOS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readMeusAnuncios(email) {
  const alvo = (email || "").toLowerCase();
  return readTodosAnuncios().filter((a) => (a.anunciante || "").toLowerCase() === alvo);
}

export function addAnuncio(dados, emailAnunciante) {
  if (typeof window === "undefined") return null;
  const anuncio = {
    id: idNovo(),
    anunciante: emailAnunciante,
    titulo: String(dados.titulo || "").trim(),
    tipo: TIPOS.includes(dados.tipo) ? dados.tipo : "Apartamento",
    transacao: dados.transacao === "arrendar" ? "arrendar" : "vender",
    preco: Math.max(0, Math.round(+(dados.preco || 0))),
    provincia: String(dados.provincia || "").trim(),
    bairro: String(dados.bairro || "").trim(),
    quartos: Math.max(0, Math.round(+(dados.quartos || 0))),
    area: Math.max(0, Math.round(+(dados.area || 0))),
    descricao: String(dados.descricao || "").trim(),
    telefone: String(dados.telefone || "").trim(),
    estado: "Pendente de revisão",
    publicadoEm: Date.now(),
  };
  const todos = readTodosAnuncios();
  todos.push(anuncio);
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(todos));
  return anuncio;
}

export function removerAnuncio(id, emailAnunciante) {
  if (typeof window === "undefined") return;
  const alvo = (emailAnunciante || "").toLowerCase();
  const restantes = readTodosAnuncios().filter(
    (a) => !(a.id === id && (a.anunciante || "").toLowerCase() === alvo)
  );
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(restantes));
}

/* Edita os campos editáveis de um anúncio do próprio anunciante */
export function updateAnuncio(id, emailAnunciante, campos) {
  if (typeof window === "undefined") return null;
  const alvo = (emailAnunciante || "").toLowerCase();
  const todos = readTodosAnuncios();
  const a = todos.find((x) => x.id === id && (x.anunciante || "").toLowerCase() === alvo);
  if (!a) return null;
  const editaveis = ["titulo", "tipo", "transacao", "preco", "provincia", "bairro", "quartos", "area", "descricao", "telefone"];
  for (const k of editaveis) {
    if (campos[k] === undefined) continue;
    a[k] = typeof a[k] === "number" ? Math.max(0, Math.round(+(campos[k] || 0))) : String(campos[k]).trim();
  }
  a.estado = "Pendente de revisão";
  a.editadoEm = Date.now();
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(todos));
  return a;
}

/* Duplica (cópia rascunho para reanunciar) */
export function duplicarAnuncio(id, emailAnunciante) {
  if (typeof window === "undefined") return null;
  const alvo = (emailAnunciante || "").toLowerCase();
  const todos = readTodosAnuncios();
  const a = todos.find((x) => x.id === id && (x.anunciante || "").toLowerCase() === alvo);
  if (!a) return null;
  const copia = {
    ...a,
    id: idNovo(),
    titulo: a.titulo + " (cópia)",
    estado: "Pendente de revisão",
    publicadoEm: Date.now(),
    destaqueAte: null,
  };
  todos.push(copia);
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(todos));
  return copia;
}

/* Destacar por 30 dias (demo — no real cobre com plano) */
const DIA = 24 * 60 * 60 * 1000;

export function setDestaque(id, emailAnunciante, ativo) {
  if (typeof window === "undefined") return null;
  const alvo = (emailAnunciante || "").toLowerCase();
  const todos = readTodosAnuncios();
  const a = todos.find((x) => x.id === id && (x.anunciante || "").toLowerCase() === alvo);
  if (!a) return null;
  a.destaqueAte = ativo ? Date.now() + 30 * DIA : null;
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(todos));
  return a;
}

export function destaqueAtivo(a) {
  return Boolean(a.destaqueAte && a.destaqueAte > Date.now());
}
