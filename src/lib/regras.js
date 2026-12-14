/**
 * Regras de negócio puras (sem I/O): estados, papéis, validações e conflitos.
 * Importado por src/lib/db.js e testável em tests/unit/regras.spec.js.
 */

export const ESTADOS_IMOVEL = [
  "rascunho",
  "em_revisao",
  "correcao_pedida",
  "publicado",
  "rejeitado",
  "pausado",
  "expirado",
];

// Transições permitidas por papel: dono (anunciante) vs staff de moderação.
export const TRANSICOES_DONO = {
  rascunho: ["em_revisao"],
  correcao_pedida: ["em_revisao", "rascunho"],
  em_revisao: ["rascunho"],
  publicado: ["pausado"],
  pausado: ["em_revisao", "expirado"],
  rejeitado: ["em_revisao"],
  expirado: ["rascunho"],
};

export const TRANSICOES_MODERACAO = {
  em_revisao: ["publicado", "correcao_pedida", "rejeitado"],
  correcao_pedida: ["publicado", "rejeitado"],
  publicado: ["pausado"],
  pausado: ["publicado", "expirado"],
  rejeitado: ["em_revisao"],
};

export const ESTADOS_PUBLICOS = ["publicado", "pausado"];

export const PAPEIS = ["comprador", "anunciante", "moderador", "gestor_comercial", "suporte", "administrador"];
export const PAPEIS_STAFF = ["moderador", "gestor_comercial", "suporte", "administrador"];

/** Normaliza estados antigos guardados na base (ex.: "inativo" -> "pausado"). */
export function normalizarEstadoImovel(estado) {
  const e = String(estado || "").trim().toLowerCase();
  if (e === "inativo" || e === "inactivo" || e === "inactive") return "pausado";
  if (ESTADOS_IMOVEL.includes(e)) return e;
  return "publicado";
}

export function normalizarPapel(profile) {
  if (!profile) return "comprador";
  const papel = String(profile.papel || "").trim().toLowerCase();
  if (PAPEIS.includes(papel)) return papel;
  if (profile.is_superuser) return "administrador";
  return profile.tipo === "anunciante" ? "anunciante" : "comprador";
}

export function papelDoUtilizador(user) {
  if (!user) return "comprador";
  return normalizarPapel(user);
}

export function temPapel(user, papeis) {
  return papeis.includes(papelDoUtilizador(user));
}

export function podeTransicionar(de, para, papelStaff = false) {
  const tabela = papelStaff ? TRANSICOES_MODERACAO : TRANSICOES_DONO;
  const deN = normalizarEstadoImovel(de);
  const lista = tabela[deN] || [];
  return lista.includes(para);
}

/**
 * Validações mínimas para submeter um anúncio a revisão (spec F01).
 * Devolve lista de erros (vazia = válido).
 */
export function validarSubmissaoImovel(dados = {}, { fotos = 0, temCapa = false, contacto = "" } = {}) {
  const erros = [];
  if (!(Number(dados.preco) > 0)) erros.push("preco: O preço deve ser maior que 0.");
  if (!String(dados.titulo || "").trim()) erros.push("titulo: O título é obrigatório.");
  if (String(dados.descricao || "").trim().length < 120)
    erros.push("descricao: A descrição deve ter pelo menos 120 caracteres.");
  if (!temCapa && !dados.foto_capa && Number(fotos) === 0) erros.push("fotos: É obrigatória uma fotografia de capa.");
  if (Number(fotos) + (temCapa || dados.foto_capa ? 1 : 0) < 3)
    erros.push("fotos: São necessárias pelo menos 3 fotografias.");
  const telefone = String(contacto || dados.telefone_contacto || "").replace(/\D/g, "");
  if (telefone.length < 9) erros.push("contacto: Indique um telefone de contacto válido (mínimo 9 dígitos).");
  if (!(Number(dados.area) > 0) && ["terreno", "armazem", "loja", "escritorio"].includes(dados.tipo))
    erros.push("area: A área é obrigatória para este tipo de imóvel.");
  return erros;
}

export const ESTADOS_LEAD = ["novo", "contactado", "negociacao", "visita_marcada", "ganho", "perdido"];
export const TRANSICOES_LEAD = {
  novo: ["contactado", "negociacao", "perdido"],
  contactado: ["negociacao", "visita_marcada", "perdido"],
  negociacao: ["visita_marcada", "ganho", "perdido"],
  visita_marcada: ["negociacao", "ganho", "perdido"],
  ganho: [],
  perdido: ["novo"],
};

export function normalizarEstadoLead(row) {
  const e = String(row?.estado || "").trim().toLowerCase();
  if (ESTADOS_LEAD.includes(e)) return e;
  return row?.tratado ? "contactado" : "novo";
}

export function podeTransicionarLead(de, para) {
  return (TRANSICOES_LEAD[de] || []).includes(para);
}

export const ATRIBUICAO_LEAD = { novo: "novo", contactado: "contactado" };

export const ESTADOS_VISITA = ["pedido", "confirmada", "reagendada", "realizada", "cancelada", "nao_compareceu", "recusada"];
export const TRANSICOES_VISITA = {
  pedido: ["confirmada", "recusada", "cancelada", "reagendada"],
  confirmada: ["realizada", "cancelada", "nao_compareceu", "reagendada"],
  reagendada: ["confirmada", "cancelada"],
  realizada: [],
  cancelada: ["pedido"],
  recusada: ["pedido"],
  nao_compareceu: ["pedido"],
};

/** Sobreposição de intervalos [inicio, fim) em ms ou Date. */
export function conflitaVisita(existentes = [], inicio, fim, ignorarId = null) {
  const ini = new Date(inicio).getTime();
  const f = new Date(fim).getTime();
  if (Number.isNaN(ini) || Number.isNaN(f) || f <= ini) return false;
  return existentes.some((v) => {
    if (ignorarId && String(v.$id || v.id) === String(ignorarId)) return false;
    if (!["pedido", "confirmada", "reagendada"].includes(v.estado)) return false;
    const vi = new Date(v.inicio).getTime();
    const vf = new Date(v.fim).getTime();
    return ini < vf && f > vi;
  });
}

export function validarJanelaVisita(inicio, fim, agora = new Date()) {
  const ini = new Date(inicio).getTime();
  const f = new Date(fim).getTime();
  if (Number.isNaN(ini) || Number.isNaN(f) || f <= ini) return "Horário inválido.";
  const ms = ini - agora.getTime();
  if (ms < 2 * 60 * 60 * 1000) return "O pedido deve ter pelo menos 2h de antecedência.";
  if (ms > 30 * 24 * 60 * 60 * 1000) return "O pedido deve ser no máximo 30 dias antes.";
  return null;
}

/** Normaliza telefone para comparação de dedupe (F03). */
export function normalizarTelefone(valor) {
  const d = String(valor || "").replace(/\D/g, "");
  return d.length > 9 ? d.slice(-9) : d;
}

export const MOTIVOS_REJEICAO = [
  "fotos_nao_correspondem",
  "preco_ou_area_incoerentes",
  "contacto_invalido",
  "contacto_de_terceiros",
  "duplicado",
  "descricao_insuficiente",
  "outro",
];
