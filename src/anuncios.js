/* Anúncios do anunciante: sincronizado com a base de dados SQLite via API + fallback local */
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

export async function addAnuncio(dados, emailAnunciante) {
  if (typeof window === "undefined") return null;
  const isVenda = dados.transacao !== "arrendar";
  const anuncio = {
    id: idNovo(),
    anunciante: emailAnunciante,
    titulo: String(dados.titulo || "").trim(),
    tipo: TIPOS.includes(dados.tipo) ? dados.tipo : "Apartamento",
    transacao: isVenda ? "vender" : "arrendar",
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

  // Grava também na base de dados SQLite
  try {
    const local = [dados.provincia, dados.bairro].filter(Boolean).join(" · ") || "Luanda";
    const res = await fetch("/api/imoveis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: anuncio.titulo,
        tipo: isVenda ? "comprar" : "arrendar",
        preco: anuncio.preco,
        local,
        tipologia: anuncio.quartos > 0 ? `T${anuncio.quartos}` : "T1",
        quartos: anuncio.quartos,
        area: anuncio.area,
        descricao: anuncio.descricao,
        telefone_contacto: anuncio.telefone,
        estado: "em_revisao",
      }),
    });
    if (res.ok) {
      const dbProp = await res.json();
      if (dbProp && dbProp.id) {
        anuncio.dbId = dbProp.id;
      }
    }
  } catch (err) {
    console.warn("Aviso ao guardar na BD:", err);
  }

  return anuncio;
}

export async function removerAnuncio(id, emailAnunciante) {
  if (typeof window === "undefined") return;
  const alvo = (emailAnunciante || "").toLowerCase();
  const todos = readTodosAnuncios();
  const alvoAnuncio = todos.find((a) => a.id === id);
  const restantes = todos.filter(
    (a) => !(a.id === id && (a.anunciante || "").toLowerCase() === alvo)
  );
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(restantes));

  if (alvoAnuncio?.dbId || !isNaN(Number(id))) {
    try {
      await fetch(`/api/imoveis/${alvoAnuncio?.dbId || id}`, { method: "DELETE" });
    } catch {}
  }
}

export async function updateAnuncio(id, emailAnunciante, patch) {
  if (typeof window === "undefined") return null;
  const todos = readTodosAnuncios();
  const idx = todos.findIndex(
    (a) => a.id === id && (a.anunciante || "").toLowerCase() === (emailAnunciante || "").toLowerCase()
  );
  if (idx === -1) return null;
  todos[idx] = { ...todos[idx], ...patch, atualizadoEm: Date.now() };
  window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(todos));

  const alvoAnuncio = todos[idx];
  if (alvoAnuncio?.dbId || !isNaN(Number(id))) {
    try {
      await fetch(`/api/imoveis/${alvoAnuncio?.dbId || id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
    } catch {}
  }

  return todos[idx];
}

export function setDestaque(id, emailAnunciante, ativo) {
  return updateAnuncio(id, emailAnunciante, { destaque: Boolean(ativo) });
}

export function destaqueAtivo(anuncio) {
  return Boolean(anuncio?.destaque);
}

export function duplicarAnuncio(id, emailAnunciante) {
  const alvo = readMeusAnuncios(emailAnunciante).find((a) => a.id === id);
  if (!alvo) return null;
  const novo = { ...alvo, id: idNovo(), titulo: alvo.titulo + " (cópia)", publicadoEm: Date.now() };
  delete novo.dbId;
  const todos = readTodosAnuncios();
  todos.push(novo);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ANUNCIOS_KEY, JSON.stringify(todos));
  }
  return novo;
}
