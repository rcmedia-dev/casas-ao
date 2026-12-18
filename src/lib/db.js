/**
 * Camada de dados da aplicação, suportada pelo Appwrite (TablesDB + Users + Storage).
 *
 * Os IDs públicos (URLs /imovel/20, /agente/3, ...) mantêm-se numéricos: cada
 * linha guarda o seu `numeric_id` e o `$id` da linha é a representação decimal
 * desse mesmo número. As linhas criadas na aplicação seguem a mesma regra.
 */
import crypto from "node:crypto";
import { Query, ID } from "node-appwrite";
import { tables, users, account, DATABASE_ID, publicFileUrl, useLocalData } from "./appwrite.js";
import { listings as localListings } from "../data.js";
import {
  normalizarEstadoImovel,
  normalizarPapel,
  normalizarEstadoLead,
  podeTransicionar,
  podeTransicionarLead,
  validarSubmissaoImovel,
  conflitaVisita,
  validarJanelaVisita,
  normalizarTelefone,
  MOTIVOS_REJEICAO,
  TRANSICOES_VISITA,
  PAPEIS,
} from "./regras.js";

export { ESTADOS_IMOVEL, ESTADOS_LEAD, ESTADOS_VISITA, PAPEIS } from "./regras.js";

const T = {
  profiles: "profiles",
  properties: "properties",
  features: "features",
  photos: "property_photos",
  agents: "agents",
  agencies: "agencies",
  posts: "posts",
  faqs: "faqs",
  locations: "locations",
  leads: "leads",
  leadMessages: "lead_messages",
  favorites: "favorites",
  newsletter: "newsletter",
  geocache: "geocache",
  eventos: "propriedade_eventos",
  notificacoes: "notificacoes",
  pesquisas: "pesquisas_guardadas",
  contactoEventos: "contacto_eventos",
  visitas: "visitas",
  bloqueios: "agenda_bloqueios",
  denuncias: "denuncias",
};

const PAGE = 100;
const isNotFound = (e) => e?.code === 404;
const isConflict = (e) => e?.code === 409;

// Erros de rede transitórios do fetch/undici do SDK (ex.: "fetch failed" com
// causa ETIMEDOUT/ECONNRESET numa queda breve de rede ou socket reutilizado
// morto). Sem retry, um flap de segundos derruba a página inteira com um 500.
const CODIGOS_REDE_TRANSITORIOS = new Set([
  "ETIMEDOUT",
  "ECONNRESET",
  "ECONNREFUSED",
  "ECONNABORTED",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "EAI_AGAIN",
  "ENOTFOUND",
  "EPIPE",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_SOCKET",
]);

export function isTransientNetworkError(e) {
  if (!e) return false;
  if (Number(e.code) >= 500) return true; // AppwriteException 5xx
  if (e.name === "TimeoutError") return true;
  for (const erro of [e, e.cause, e.cause?.cause]) {
    if (CODIGOS_REDE_TRANSITORIOS.has(erro?.code)) return true;
  }
  return String(e.message || "") === "fetch failed";
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Repete leituras (GET) perante falhas de rede transitórias, com backoff
 * curto. Erros não transitórios (404, 401, validações) propagam de imediato.
 * Esgotadas as tentativas, lança um erro com a causa visível (o "fetch failed"
 * do undici esconde o código real em `cause`).
 */
export async function comRetryTransitorio(fn, { tentativas = 3, atrasoBaseMs = 300 } = {}) {
  let ultimoErro;
  for (let i = 0; i < tentativas; i++) {
    try {
      return await fn();
    } catch (e) {
      ultimoErro = e;
      if (!isTransientNetworkError(e)) throw e;
      if (i === tentativas - 1) throw erroRedeFinal(e, tentativas);
      await esperar(atrasoBaseMs * (i + 1));
    }
  }
  throw ultimoErro;
}

function erroRedeFinal(e, tentativas) {
  const codigo = e?.cause?.code || e?.cause?.cause?.code || e?.code || "rede";
  return new Error(
    `Falha de rede ao contactar o Appwrite após ${tentativas} tentativas (${codigo}). Verifique a ligação/endpoint (${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || "por definir"}).`,
    { cause: e }
  );
}

function compact(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0))
  );
}

// ----------------------------------------------------------------
// Fallback local (sem Appwrite configurado, só desenvolvimento)
// Reconstrói as linhas das tabelas a partir do snapshot em src/data.js
// (listings já traz agent/agency embutidos). Tabelas sem dados locais
// (profiles, leads, favorites, posts, faqs, geocache…) devolvem [].
// ----------------------------------------------------------------
function localPropertyRow(listing) {
  const { features_list, agent, agency, price, title, cover_image, ...rest } = listing;
  return {
    ...rest,
    $id: String(listing.numeric_id ?? listing.id),
    numeric_id: listing.numeric_id ?? Number(listing.id),
    preco: listing.preco ?? price?.amount ?? 0,
    agent_id: agent ? String(agent.id) : undefined,
    agency_id: agency ? String(agency.id) : undefined,
    foto_capa: listing.foto_capa || listing.img || "",
  };
}

function localRowsMap() {
  const properties = localListings.map(localPropertyRow);
  const agentsById = new Map();
  const agenciesById = new Map();
  const featuresByKey = new Map();
  for (const l of localListings) {
    if (l.agent) agentsById.set(String(l.agent.id), { ...l.agent, $id: String(l.agent.id), numeric_id: l.agent.id });
    if (l.agency)
      agenciesById.set(String(l.agency.id), { ...l.agency, $id: String(l.agency.id), numeric_id: l.agency.id });
    for (const f of l.features_list || []) {
      const key = `${f.id}:${f.name}`;
      if (!featuresByKey.has(key)) featuresByKey.set(key, { ...f, $id: String(f.id), name: f.name, icon: f.icon });
    }
  }
  return {
    properties,
    agents: [...agentsById.values()],
    agencies: [...agenciesById.values()],
    features: [...featuresByKey.values()],
  };
}

function localRows(tableId, queries = []) {
  const map = localRowsMap();
  let rows = map[tableId] || [];
  // Queries usados em db.js são Object.assign-style descriptors de
  // node-appwrite (Query.equal) — objetos com método toString() do tipo
  // `equal("campo", [valores…])`. Aplicamos só equal/orderAsc/limit/offset
  // de forma defensiva; qualquer outra query é ignorada.
  let offset = 0;
  let limit = null;
  for (const q of queries || []) {
    let s = "";
    try { s = q?.toString?.() || JSON.stringify(q); } catch { s = ""; }
    const eq = s.match(/equal\("([^"]+)",\s*\[([^\]]*)\]\)/);
    if (eq) {
      const field = eq[1];
      const vals = [...eq[2].matchAll(/"([^"]*)"/g)].map((m) => m[1]);
      if (vals.length) rows = rows.filter((r) => vals.includes(String(r[field] ?? "")));
      continue;
    }
    const lm = s.match(/limit\((\d+)\)/);
    if (lm) limit = Number(lm[1]);
    const om = s.match(/offset\((\d+)\)/);
    if (om) offset = Number(om[1]);
  }
  rows = [...rows].sort((a, b) => String(a.$id).localeCompare(String(b.$id)));
  // feature_ids: ids numéricos das features do anúncio (para hasFeature).
  if (tableId === T.properties) {
    rows = rows.map((r) => {
      const src = localListings.find((l) => String(l.numeric_id ?? l.id) === String(r.$id));
      return { ...r, feature_ids: (src?.features_list || []).map((f) => String(f.id)) };
    });
  }
  if (limit != null) rows = rows.slice(offset, offset + limit);
  return rows;
}

function numericId(row) {
  const n = Number(row?.numeric_id);
  if (Number.isFinite(n) && n > 0) return n;
  const fromId = Number(row?.$id);
  return Number.isFinite(fromId) ? fromId : null;
}

/** Lista todas as linhas de uma tabela, paginando em blocos de 100. */
export async function fetchRows(tableId, queries = []) {
  if (useLocalData()) return localRows(tableId, queries);
  const rows = [];
  for (let offset = 0; ; offset += PAGE) {
    const res = await comRetryTransitorio(() =>
      tables().listRows(DATABASE_ID, tableId, [
        ...queries,
        Query.orderAsc("$id"),
        Query.limit(PAGE),
        Query.offset(offset),
      ])
    );
    rows.push(...res.rows);
    if (res.rows.length < PAGE) break;
  }
  return rows;
}

export async function getRowById(tableId, rowId) {
  if (useLocalData()) {
    const rows = await fetchRows(tableId);
    return rows.find((r) => String(r.$id) === String(rowId)) || null;
  }
  try {
    return await comRetryTransitorio(() => tables().getRow(DATABASE_ID, tableId, String(rowId)));
  } catch (e) {
    if (isNotFound(e)) return null;
    throw e;
  }
}

async function insertRow(tableId, data, rowId = ID.unique()) {
  return tables().createRow(DATABASE_ID, tableId, rowId, compact(data));
}

async function patchRow(tableId, rowId, data) {
  return tables().updateRow(DATABASE_ID, tableId, String(rowId), compact(data));
}

async function removeRow(tableId, rowId) {
  try {
    await tables().deleteRow(DATABASE_ID, tableId, String(rowId));
    return true;
  } catch (e) {
    if (isNotFound(e)) return false;
    throw e;
  }
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const s = String(value);
  const normalized = s.includes("T") ? s : s.replace(" ", "T");
  const withZone = /(Z|[+-]\d\d:?\d\d)$/.test(normalized) ? normalized : `${normalized}Z`;
  const d = new Date(withZone);
  return Number.isNaN(d.getTime()) ? null : d;
}

function mediaUrl(value) {
  if (!value) return null;
  const s = String(value);
  if (/^https?:\/\//i.test(s) || s.startsWith("/")) return s;
  // Ficheiros legados guardados em public/media (contêm pasta); novos ficheiros
  // ficam no bucket do Appwrite e são guardados apenas pelo fileId.
  if (s.includes("/")) return `/media/${s}`;
  return publicFileUrl(s);
}

// -------------------------------------------------------------
// Password hashing compatível com Django (pbkdf2_sha256)
// -------------------------------------------------------------
export function verifyDjangoPassword(password, djangoHash) {
  if (!djangoHash || !password) return false;
  const parts = String(djangoHash).split("$");
  if (parts.length === 4 && parts[0] === "pbkdf2_sha256") {
    const iterations = parseInt(parts[1], 10);
    const salt = parts[2];
    const expected = parts[3];
    const key = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("base64");
    return key === expected;
  }
  return password === djangoHash;
}

export function hashDjangoPassword(password) {
  const iterations = 100000;
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("base64");
  return `pbkdf2_sha256$${iterations}$${salt}$${key}`;
}

// -------------------------------------------------------------
// Mapeamento de linhas para o contrato público do casas.ao
// -------------------------------------------------------------
export const CATEGORIAS = [
  "moradia",
  "apartamento",
  "vivenda",
  "terreno",
  "loja",
  "escritorio",
  "armazem",
  "quarto",
  "outros",
];

export function mapCategory(tipologia, titulo = "") {
  const s = `${titulo}`.toLowerCase();
  if (s.includes("vivenda") || /(^|\s)vila(\s|$)/.test(s)) return "vivenda";
  if (s.includes("moradia") || s.includes("quinta")) return "moradia";
  if (s.includes("terreno") || s.includes("lote")) return "terreno";
  if (s.includes("armaz")) return "armazem";
  if (s.includes("loja")) return "loja";
  if (s.includes("escrit") || s.includes("escritório") || s.includes("comercial")) return "escritorio";
  if (s.includes("quarto")) return "quarto";
  if (/^t\d/.test(String(tipologia || "").toLowerCase())) return "apartamento";
  return "outros";
}

export function mapAgent(row) {
  if (!row) return null;
  const id = numericId(row);
  return {
    ...row,
    id,
    numeric_id: id,
    especialidades_list: row.especialidades
      ? String(row.especialidades)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [],
  };
}

export function mapAgency(row) {
  if (!row) return null;
  const id = numericId(row);
  return { ...row, id, numeric_id: id };
}

export function mapProperty(row, features = [], agent = null, agency = null) {
  if (!row) return null;
  const id = numericId(row);
  const cat = mapCategory(row.tipologia || "", row.titulo || "");
  const coverUrl = mediaUrl(row.foto_capa) || mediaUrl(row.img) || null;
  const isRent = row.tipo === "arrendar";
  const criadoEm = toDate(row.criado_em);
  const isNovo = criadoEm ? Date.now() - criadoEm.getTime() < 7 * 24 * 60 * 60 * 1000 : false;
  const ag = mapAgent(agent);
  const ac = mapAgency(agency);

  return {
    id: row.$id != null ? String(row.$id) : String(id),
    numeric_id: id,
    title: row.titulo,
    titulo: row.titulo,
    price: {
      amount: Number(row.preco) || 0,
      currency: "AOA",
      period: isRent ? "month" : "total",
    },
    preco: Number(row.preco) || 0,
    tipo: row.tipo,
    tipologia: row.tipologia || "T2",
    location: {
      label: row.local || "Luanda",
      id: (row.local || "luanda").toLowerCase().split("·")[0].trim().replace(/[^a-z0-9]/g, "") || "luanda",
    },
    local: row.local,
    features: {
      bedrooms: row.quartos !== null && row.quartos !== undefined ? Number(row.quartos) : null,
      bathrooms: row.wc !== null && row.wc !== undefined ? Number(row.wc) : null,
      area_m2: row.area !== null && row.area !== undefined && Number(row.area) > 0 ? Number(row.area) : null,
    },
    quartos: row.quartos || 0,
    wc: row.wc || 1,
    area: row.area || 0,
    features_list: features,
    cover_image: {
      url: coverUrl,
      alt: row.titulo,
      width: 800,
      height: 533,
    },
    img: coverUrl,
    verification: {
      badge: Boolean(row.selo_verificado),
      level: row.selo_verificado ? "verified" : row.telefone_contacto ? "contact_verified" : "none",
    },
    selo_verificado: Boolean(row.selo_verificado),
    sponsored: Boolean(row.destaque),
    destaque: Boolean(row.destaque),
    is_novo: isNovo,
    transacao_label: isRent ? "Arrendamento" : "Venda",
    category: cat,
    conservacao: row.conservacao || null,
    mobiliario: row.mobiliario || null,
    descricao: row.descricao || "",
    description: row.descricao || "",
    agent: ag,
    agency: ac,
    owner_id: row.owner_id || null,
    estado: normalizarEstadoImovel(row.estado),
    foto_capa: row.foto_capa || null,
    views_count: row.views_count || 0,
    telefone_contacto: row.telefone_contacto || (ag ? ag.telefone : ""),
    criado_em: row.criado_em,
  };
}

// -------------------------------------------------------------
// LOCALIZAÇÕES
// -------------------------------------------------------------
export async function listLocations({ nivel, parentId } = {}) {
  const rows = await fetchRows(T.locations);
  return rows
    .filter((l) => (nivel ? l.nivel === nivel : true))
    .filter((l) => (parentId ? Number(l.parent_id) === Number(parentId) : true))
    .map((l) => ({ ...l, id: numericId(l) }))
    .sort(
      (a, b) =>
        Number(Boolean(b.destaque)) - Number(Boolean(a.destaque)) || String(a.nome).localeCompare(String(b.nome))
    );
}

export async function getLocationTree() {
  const [all, publicados] = await Promise.all([
    listLocations(),
    fetchRows(T.properties, [Query.equal("estado", "publicado")]),
  ]);
  const locais = publicados.map((r) => String(r.local || "").toLowerCase());
  const countFor = (nome) => locais.filter((l) => l.includes(String(nome).toLowerCase())).length;

  const byId = new Map(
    all.map((l) => [Number(l.id), { ...l, active_listings_count: countFor(l.nome), children: [] }])
  );
  const roots = [];
  for (const l of byId.values()) {
    if (l.parent_id && byId.has(Number(l.parent_id))) byId.get(Number(l.parent_id)).children.push(l);
    else roots.push(l);
  }
  return roots;
}

export async function localNamesForLocation(id) {
  const all = await listLocations();
  const root = all.find((l) => Number(l.id) === Number(id));
  if (!root) return [];
  const nomes = [root.nome];
  const stack = [Number(root.id)];
  while (stack.length) {
    const pid = stack.pop();
    for (const child of all.filter((l) => Number(l.parent_id) === pid)) {
      nomes.push(child.nome);
      stack.push(Number(child.id));
    }
  }
  return nomes;
}

// -------------------------------------------------------------
// Features / agentes / agências em lote
// -------------------------------------------------------------
async function lookupTables() {
  const [features, agents, agencies] = await Promise.all([
    fetchRows(T.features),
    fetchRows(T.agents),
    fetchRows(T.agencies),
  ]);
  const featureById = new Map(features.map((f) => [f.$id, { id: numericId(f), name: f.name, icon: f.icon }]));
  const agentById = new Map(agents.map((a) => [a.$id, a]));
  const agencyById = new Map(agencies.map((a) => [a.$id, a]));
  return { featureById, agentById, agencyById };
}

function featuresFor(row, featureById) {
  if (!Array.isArray(row.feature_ids)) return [];
  return row.feature_ids.map((fid) => featureById.get(String(fid))).filter(Boolean);
}

function enrich(row, refs) {
  return mapProperty(
    row,
    featuresFor(row, refs.featureById),
    row.agent_id ? refs.agentById.get(String(row.agent_id)) : null,
    row.agency_id ? refs.agencyById.get(String(row.agency_id)) : null
  );
}

// -------------------------------------------------------------
// PROPERTIES
// -------------------------------------------------------------
export async function queryProperties(options = {}) {
  const {
    transacao,
    tipo,
    q,
    categoria,
    local,
    localNames,
    quartos,
    wc,
    areaMin,
    areaMax,
    precoMin,
    precoMax,
    comodidades,
    estacionamento,
    conservacao,
    mobiliario,
    destaque,
    ordem,
    owner_id,
    estado = "publicado",
    limit,
    offset,
  } = options;

  const [allRows, refs] = await Promise.all([fetchRows(T.properties), lookupTables()]);
  const featureByName = new Map([...refs.featureById.values()].map((f) => [String(f.name).toLowerCase(), f.id]));

  const hasFeature = (row, nome) => {
    const fid = featureByName.get(String(nome).toLowerCase());
    return Boolean(fid && Array.isArray(row.feature_ids) && row.feature_ids.map(String).includes(String(fid)));
  };

  let rows = allRows;

  if (estado && estado !== "all") rows = rows.filter((r) => normalizarEstadoImovel(r.estado) === normalizarEstadoImovel(estado));
  if (owner_id) rows = rows.filter((r) => String(r.owner_id || "") === String(owner_id));

  const tipoFinal = transacao || tipo;
  if (tipoFinal && tipoFinal !== "todas" && tipoFinal !== "todos") {
    if (["sale", "venda", "comprar"].includes(tipoFinal)) rows = rows.filter((r) => r.tipo === "comprar");
    else if (["rent", "renda", "arrendar"].includes(tipoFinal)) rows = rows.filter((r) => r.tipo === "arrendar");
  }

  if (destaque !== undefined) rows = rows.filter((r) => Boolean(r.destaque) === Boolean(destaque));
  if (quartos && Number(quartos) > 0) rows = rows.filter((r) => Number(r.quartos || 0) >= Number(quartos));
  if (wc && Number(wc) > 0) rows = rows.filter((r) => Number(r.wc || 0) >= Number(wc));
  if (precoMin && Number(precoMin) > 0) rows = rows.filter((r) => Number(r.preco || 0) >= Number(precoMin));
  if (precoMax && Number(precoMax) > 0) rows = rows.filter((r) => Number(r.preco || 0) <= Number(precoMax));
  if (areaMin && Number(areaMin) > 0) rows = rows.filter((r) => Number(r.area || 0) >= Number(areaMin));
  if (areaMax && Number(areaMax) > 0) rows = rows.filter((r) => Number(r.area || 0) <= Number(areaMax));
  if (estacionamento === true || estacionamento === "true") rows = rows.filter((r) => hasFeature(r, "Garagem"));
  if (Array.isArray(comodidades)) {
    for (const nome of comodidades.filter(Boolean)) rows = rows.filter((r) => hasFeature(r, nome));
  }
  if (conservacao) rows = rows.filter((r) => r.conservacao === conservacao);
  if (mobiliario) rows = rows.filter((r) => r.mobiliario === mobiliario);
  if (categoria && categoria !== "todas" && CATEGORIAS.includes(categoria)) {
    rows = rows.filter((r) => mapCategory(r.tipologia || "", r.titulo || "") === categoria);
  }
  if (local) rows = rows.filter((r) => String(r.local || "").toLowerCase().includes(String(local).toLowerCase()));
  if (Array.isArray(localNames) && localNames.length > 0) {
    const termos = localNames.filter(Boolean).map((t) => String(t).toLowerCase());
    rows = rows.filter((r) => termos.some((t) => String(r.local || "").toLowerCase().includes(t)));
  }
  if (q) {
    const term = String(q).toLowerCase();
    rows = rows.filter((r) =>
      [r.titulo, r.local, r.descricao, r.tipologia].some((v) => String(v || "").toLowerCase().includes(term))
    );
  }

  const porCriado = (a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || ""));
  const porDestaque = (a, b) => Number(Boolean(b.destaque)) - Number(Boolean(a.destaque));
  const comparadores = {
    precoasc: (a, b) => Number(a.preco || 0) - Number(b.preco || 0),
    precodesc: (a, b) => Number(b.preco || 0) - Number(a.preco || 0),
    area: (a, b) => Number(b.area || 0) - Number(a.area || 0),
    recentes: porCriado,
    relevancia: (a, b) =>
      porDestaque(a, b) || Number(b.views_count || 0) - Number(a.views_count || 0) || porCriado(a, b),
  };
  rows = [...rows].sort(comparadores[ordem] || ((a, b) => porDestaque(a, b) || porCriado(a, b)));

  const total = limit ? rows.length : null;
  if (limit) {
    const start = Number(offset) || 0;
    rows = rows.slice(start, start + Number(limit));
  }

  return { total, imoveis: rows.map((r) => enrich(r, refs)) };
}

export async function listProperties(options = {}) {
  return (await queryProperties(options)).imoveis;
}

export async function listPropertiesPaged(options = {}) {
  const { limit, offset, ...rest } = options;
  return queryProperties({ ...rest, limit: limit || 6, offset });
}

export async function getPropertyById(id, { incrementViews = true } = {}) {
  const numId = Number(id);
  if (!numId) return null;
  if (useLocalData()) {
    const row = await getRowById(T.properties, numId);
    if (!row) return null;
    const [agent, agency, features, gallery] = await Promise.all([
      row.agent_id ? getRowById(T.agents, row.agent_id) : null,
      row.agency_id ? getRowById(T.agencies, row.agency_id) : null,
      featureRowsFor(row),
      getPropertyPhotos(numId),
    ]);
    const prop = mapProperty(row, features, agent, agency);
    prop.gallery = gallery;
    return prop;
  }
  const row = await getRowById(T.properties, numId);
  if (!row) return null;

  if (incrementViews) {
    try {
      await tables().incrementRowColumn(DATABASE_ID, T.properties, String(row.$id), "views_count", 1);
      row.views_count = Number(row.views_count || 0) + 1;
    } catch {}
  }

  const [agent, agency, features, gallery] = await Promise.all([
    row.agent_id ? getRowById(T.agents, row.agent_id) : null,
    row.agency_id ? getRowById(T.agencies, row.agency_id) : null,
    featureRowsFor(row),
    getPropertyPhotos(numId),
  ]);

  const prop = mapProperty(row, features, agent, agency);
  prop.gallery = gallery;
  return prop;
}

async function featureRowsFor(row) {
  if (!Array.isArray(row.feature_ids) || row.feature_ids.length === 0) return [];
  const all = await fetchRows(T.features);
  const byId = new Map(all.map((f) => [f.$id, { id: numericId(f), name: f.name, icon: f.icon }]));
  return row.feature_ids.map((fid) => byId.get(String(fid))).filter(Boolean);
}

async function nextNumericId(tableId, column = "numeric_id") {
  const res = await comRetryTransitorio(() =>
    tables().listRows(DATABASE_ID, tableId, [Query.orderDesc(column), Query.limit(1)])
  );
  return (Number(res.rows[0]?.[column]) || 0) + 1;
}

export async function createProperty(data, ownerId = null) {
  const numeric = await nextNumericId(T.properties);
  const row = await insertRow(
    T.properties,
    {
      numeric_id: numeric,
      tipo: data.tipo || "comprar",
      preco: Number(data.preco) || 0,
      titulo: data.titulo || "Imóvel",
      local: data.local || "Luanda",
      tipologia: data.tipologia || "T2",
      quartos: Number(data.quartos) || 0,
      wc: Number(data.wc) || 1,
      area: Number(data.area) || 0,
      img: data.img || data.foto_url || "",
      destaque: Boolean(data.destaque),
      criado_em: new Date().toISOString(),
      agent_id: data.agent_id ? String(data.agent_id) : undefined,
      agency_id: data.agency_id ? String(data.agency_id) : undefined,
      estado: normalizarEstadoImovel(data.estado || "rascunho"),
      selo_verificado: Boolean(data.selo_verificado),
      moderador_id: data.moderador_id || undefined,
      nota_correcao: data.nota_correcao || undefined,
      motivo_rejeicao: data.motivo_rejeicao || undefined,
      submetido_em: data.estado === "em_revisao" ? new Date().toISOString() : data.submetido_em || undefined,
      publicado_em: data.estado === "publicado" ? new Date().toISOString() : undefined,
      expira_em: data.expira_em || undefined,
      preco_anterior: Number(data.preco_anterior) || Number(data.preco) || 0,
      latitude: data.latitude !== undefined && data.latitude !== null ? Number(data.latitude) : undefined,
      longitude: data.longitude !== undefined && data.longitude !== null ? Number(data.longitude) : undefined,
      owner_id: ownerId || data.owner_id || undefined,
      telefone_contacto: data.telefone_contacto || "",
      views_count: 0,
      foto_capa: data.foto_capa || "",
      descricao: data.descricao || "",
      conservacao: data.conservacao || undefined,
      mobiliario: data.mobiliario || undefined,
      feature_ids: Array.isArray(data.feature_ids) ? data.feature_ids.map(String) : undefined,
    },
    String(numeric)
  );
  return getPropertyById(row.$id);
}

export async function updateProperty(id, data, ownerId = null, meta = {}) {
  const existing = await getRowById(T.properties, Number(id));
  if (!existing) return null;
  if (ownerId && String(existing.owner_id || "") !== String(ownerId) && !meta.papelStaff) return null;

  if (data.estado !== undefined) {
    const de = normalizarEstadoImovel(existing.estado);
    const para = normalizarEstadoImovel(data.estado);
    if (para !== de) {
      const staff = Boolean(meta.papelStaff);
      if (!meta.bypassTransicao && !podeTransicionar(de, para, staff) && !(staff && podeTransicionar(de, para, false))) {
        throw new Error(`Transição não permitida: ${de} → ${para}.`);
      }
      if (para === "correcao_pedida" && !String(data.nota_correcao || existing.nota_correcao || "").trim()) {
        throw new Error("Pedir correção exige uma nota obrigatória.");
      }
      if (para === "rejeitado") {
        const motivo = data.motivo_rejeicao || existing.motivo_rejeicao || "outro";
        if (!MOTIVOS_REJEICAO.includes(motivo)) throw new Error("Motivo de rejeição inválido.");
        data = { ...data, motivo_rejeicao: motivo };
      }
      data = {
        ...data,
        ...(para === "em_revisao" ? { submetido_em: new Date().toISOString() } : {}),
        ...(para === "publicado" ? { publicado_em: new Date().toISOString(), selo_verificado: true } : {}),
        ...(para === "pausado" ? { selo_verificado: false } : {}),
      };
    }
  }

  const patch = {};
  const campos = [
    "tipo",
    "titulo",
    "local",
    "tipologia",
    "estado",
    "img",
    "telefone_contacto",
    "descricao",
    "conservacao",
    "mobiliario",
  ];
  for (const campo of campos) if (data[campo] !== undefined) patch[campo] = data[campo];
  for (const campo of ["preco", "quartos", "wc", "area"]) {
    if (data[campo] !== undefined) patch[campo] = Number(data[campo]);
  }
  if (data.destaque !== undefined) patch.destaque = Boolean(data.destaque);
  if (data.foto_capa !== undefined) patch.foto_capa = data.foto_capa || "";
  if (Array.isArray(data.feature_ids)) patch.feature_ids = data.feature_ids.map(String);

  for (const campo of ["selo_verificado", "moderador_id", "nota_correcao", "motivo_rejeicao"] ) {
    if (data[campo] !== undefined) patch[campo] = campo === "selo_verificado" ? Boolean(data[campo]) : data[campo];
  }
  for (const campo of ["submetido_em", "publicado_em", "expira_em"]) {
    if (data[campo] !== undefined) patch[campo] = data[campo];
  }
  if (data.preco_anterior !== undefined) patch.preco_anterior = Number(data.preco_anterior);
  else if (data.preco !== undefined && Number(existing.preco) > 0 && Number(data.preco) !== Number(existing.preco)) {
    patch.preco_anterior = Number(existing.preco);
  }
  if (data.latitude !== undefined) patch.latitude = Number(data.latitude);
  if (data.longitude !== undefined) patch.longitude = Number(data.longitude);
  const estadoAntes = normalizarEstadoImovel(existing.estado);
  const estadoDepois = data.estado !== undefined ? normalizarEstadoImovel(data.estado) : estadoAntes;
  await patchRow(T.properties, existing.$id, patch);
  if (estadoDepois !== estadoAntes) {
    await registarEventoPropriedade(existing.$id, {
      de_estado: estadoAntes,
      para_estado: estadoDepois,
      autor_id: meta.autorId || ownerId || existing.owner_id || "",
      papel: meta.papel || (meta.papelStaff ? "moderacao" : "anunciante"),
      nota: data.nota_correcao || meta.nota || "",
      motivo: data.motivo_rejeicao || meta.motivo || "",
    }).catch(() => {});
    const dono = existing.owner_id;
    if (dono && String(dono) !== String(meta.autorId || "")) {
      await criarNotificacao(dono, {
        evento: `imovel_${estadoDepois}`,
        titulo: "Anúncio atualizado",
        mensagem: `O anúncio "${existing.titulo || ""}" passou para ${estadoDepois}.`,
        payload: { imovel_id: String(existing.$id), estado: estadoDepois },
      }).catch(() => {});
    }
  }
  return getPropertyById(existing.$id);
}

export async function deleteProperty(id, ownerId = null, meta = {}) {
  const row = await getRowById(T.properties, Number(id));
  if (!row) return false;
  if (ownerId && String(row.owner_id || "") !== String(ownerId) && !meta.papelStaff) return false;
  await removePropertyData(row.$id);
  return true;
}

// -------------------------------------------------------------
// EVENTOS / AUDITORIA (append-only, Fase 0/F02)
// -------------------------------------------------------------
export async function registarEventoPropriedade(imovelId, { de_estado = "", para_estado, autor_id = "", papel = "", nota = "", motivo = "" } = {}) {
  if (useLocalData()) return null;
  return insertRow(T.eventos, {
    imovel_id: String(imovelId),
    de_estado: de_estado || undefined,
    para_estado,
    autor_id: autor_id ? String(autor_id) : undefined,
    papel: papel || undefined,
    nota: nota || undefined,
    motivo: motivo || undefined,
    criado_em: new Date().toISOString(),
  });
}

export async function listPropertyEvents(imovelId, { desdeMeses = 24 } = {}) {
  const rows = await fetchRows(T.eventos, [Query.equal("imovel_id", String(imovelId))]);
  const desde = Date.now() - desdeMeses * 30 * 24 * 60 * 60 * 1000;
  return rows
    .map((r) => ({ id: r.$id, ...r }))
    .filter((r) => !r.criado_em || new Date(r.criado_em).getTime() >= desde)
    .sort((a, b) => String(a.criado_em || "").localeCompare(String(b.criado_em || "")));
}

/** Valida submissão (F01) a partir da linha atual + galeria. */
export async function validarImovelParaRevisao(imovelId, { contacto = "" } = {}) {
  const row = await getRowById(T.properties, Number(imovelId));
  if (!row) return ["Imóvel não encontrado."];
  const fotos = await countPropertyPhotos(row.$id).catch(() => 0);
  return validarSubmissaoImovel(row, { fotos, temCapa: Boolean(row.foto_capa), contacto });
}

/** Fila de moderação (F02): anúncios em revisão, mais antigos primeiro (SLA 24h). */
export async function listModerationQueue({ limite = 100 } = {}) {
  const rows = await fetchRows(T.properties, [Query.equal("estado", "em_revisao")]);
  const refs = await lookupTables();
  const now = Date.now();
  return rows
    .map((r) => enrich(r, refs))
    .sort((a, b) => String(a.submetido_em || a.criado_em || "").localeCompare(String(b.submetido_em || b.criado_em || "")))
    .slice(0, limite)
    .map((p) => ({ ...p, sla_excedido: p.submetido_em ? now - new Date(p.submetido_em).getTime() > 24 * 60 * 60 * 1000 : false }));
}

/** Acções de moderador (F02). papelStaff=true ignora owner check. */
export async function moderarImovel(id, { acao, nota = "", motivo = "outro", destaque, moderadorId = "" } = {}) {
  const row = await getRowById(T.properties, Number(id));
  if (!row) return null;
  const mapa = {
    aprovar: { estado: "publicado", selo_verificado: true, ...(destaque !== undefined ? { destaque: Boolean(destaque) } : {}) },
    pedir_correcao: { estado: "correcao_pedida", nota_correcao: nota, selo_verificado: false },
    rejeitar: { estado: "rejeitado", motivo_rejeicao: motivo, selo_verificado: false },
    suspender: { estado: "pausado", nota_correcao: nota || undefined, selo_verificado: false },
    atribuir: { moderador_id: moderadorId || undefined },
    expirar: { estado: "expirado", selo_verificado: false },
    republicar: { estado: "publicado", selo_verificado: true, ...(destaque !== undefined ? { destaque: Boolean(destaque) } : {}) },
  };
  const patch = mapa[acao];
  if (!patch) throw new Error("Ação de moderação desconhecida.");
  if (acao === "pedir_correcao" && !String(nota).trim()) throw new Error("Pedir correção exige uma nota obrigatória.");
  if (acao === "rejeitar" && !MOTIVOS_REJEICAO.includes(motivo)) throw new Error("Motivo de rejeição inválido.");
  return updateProperty(id, patch, null, { papelStaff: true, autorId: moderadorId, papel: "moderacao", bypassTransicao: acao === "atribuir" });
}

async function removePropertyData(propertyId) {
  const idStr = String(propertyId);
  const [photos, favorites, leads] = await Promise.all([
    fetchRows(T.photos, [Query.equal("imovel_id", idStr)]),
    fetchRows(T.favorites, [Query.equal("imovel_id", idStr)]),
    fetchRows(T.leads, [Query.equal("imovel_id", idStr)]),
  ]);
  await Promise.all([
    ...photos.map((p) => removeRow(T.photos, p.$id)),
    ...favorites.map((f) => removeRow(T.favorites, f.$id)),
    ...leads.map((l) => patchRow(T.leads, l.$id, { imovel_id: "" })),
  ]);
  await removeRow(T.properties, idStr);
}

export async function getPropertyOwnerId(id) {
  const row = await getRowById(T.properties, Number(id));
  return row?.owner_id || null;
}

// -------------------------------------------------------------
// GEOCACHE
// -------------------------------------------------------------
export async function getGeocache(chave) {
  if (useLocalData()) return null;
  const key = String(chave).toLowerCase();
  const res = await comRetryTransitorio(() =>
    tables().listRows(DATABASE_ID, T.geocache, [Query.equal("chave", key), Query.limit(1)])
  );
  return res.rows[0] || null;
}

export async function setGeocache(chave, lat, lng) {
  if (useLocalData()) return;
  const key = String(chave).toLowerCase();
  const existing = await getGeocache(key);
  const data = { chave: key, lat: lat ?? undefined, lng: lng ?? undefined, criado_em: new Date().toISOString() };
  if (existing) await patchRow(T.geocache, existing.$id, data);
  else await insertRow(T.geocache, data);
}

// -------------------------------------------------------------
// AGENTES & AGÊNCIAS
// -------------------------------------------------------------
export async function listAgencies() {
  const rows = await fetchRows(T.agencies);
  return rows.map(mapAgency).sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
}

export async function getAgencyById(id) {
  const row = await getRowById(T.agencies, Number(id));
  if (!row) return null;
  const imoveis = (await listProperties({ estado: "publicado" }))
    .filter((p) => p.agency && Number(p.agency.id) === Number(id))
    .slice(0, 6);
  return { ...mapAgency(row), imoveis };
}

export async function listAgents() {
  const [rows, properties] = await Promise.all([fetchRows(T.agents), fetchRows(T.properties)]);
  return rows
    .map((a) => ({
      ...mapAgent(a),
      total_imoveis: properties.filter((p) => String(p.agent_id || "") === String(a.$id)).length,
    }))
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
}

export async function getAgentById(id) {
  const row = await getRowById(T.agents, Number(id));
  if (!row) return null;
  const todos = (await listProperties({ estado: "all", ordem: "recentes" })).filter(
    (p) => p.agent && Number(p.agent.id) === Number(id)
  );
  return { ...mapAgent(row), imoveis: todos.slice(0, 6), total_imoveis: todos.length };
}

// -------------------------------------------------------------
// BLOG & FAQS
// -------------------------------------------------------------
export async function listPosts() {
  const rows = await fetchRows(T.posts);
  return rows.map((p) => ({ ...p, id: numericId(p) })).sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
}

export async function getPostById(id) {
  const row = await getRowById(T.posts, Number(id));
  return row ? { ...row, id: numericId(row) } : null;
}

export async function listFaqs() {
  const rows = await fetchRows(T.faqs);
  return rows.map((f) => ({ ...f, id: numericId(f) })).sort((a, b) => Number(a.ordem || 0) - Number(b.ordem || 0));
}

// -------------------------------------------------------------
// LEADS
// -------------------------------------------------------------
export async function createLead({
  imovel_id,
  nome,
  email,
  telefone = "",
  mensagem = "",
  origem = "contacto",
  user_id = null,
  canal = "",
  agente_id = "",
  campanha = "",
}) {
  const canalFinal = canal || (origem === "visita_agendada" ? "visita" : origem === "whatsapp" ? "whatsapp" : "formulario");
  // Dedupe (F03): mesmo contacto + mesmo imóvel -> agrega no lead existente.
  const tel = normalizarTelefone(telefone);
  const mail = String(email || "").trim().toLowerCase();
  if (imovel_id && (tel || mail)) {
    const existentes = await fetchRows(T.leads, [Query.equal("imovel_id", String(imovel_id))]);
    const dup = existentes.find((l) => {
      const agora = new Date(l.criado_em || 0).getTime();
      if (Date.now() - agora > 30 * 24 * 60 * 60 * 1000) return false;
      return (tel && normalizarTelefone(l.telefone) === tel) || (mail && String(l.email || "").toLowerCase() === mail);
    });
    if (dup) return dup.$id;
  }
  const propRow = imovel_id ? await getRowById(T.properties, Number(imovel_id)).catch(() => null) : null;
  const row = await insertRow(T.leads, {
    nome,
    email: email || "sem-email@casas.ao",
    telefone,
    mensagem,
    origem,
    canal: canalFinal,
    agente_id: agente_id || propRow?.agent_id || undefined,
    campanha: campanha || undefined,
    estado: "novo",
    criado_em: new Date().toISOString(),
    imovel_id: imovel_id ? String(imovel_id) : undefined,
    tratado: false,
    user_id: user_id ? String(user_id) : undefined,
  });
  const dono = propRow?.owner_id;
  if (dono && String(dono) !== String(user_id || "")) {
    await criarNotificacao(dono, {
      evento: "lead_novo",
      titulo: "Novo contacto",
      mensagem: `${nome || "Um interessado"} contactou o anúncio "${propRow?.titulo || ""}".`,
      payload: { lead_id: String(row.$id), imovel_id: String(imovel_id || ""), canal: canalFinal },
    }).catch(() => {});
  }
  return row.$id;
}

/** Regista clique de contacto (WhatsApp/telefone) como intenção (F03). */
export async function registarContactoEvento(imovelId, canal, userId = null) {
  await insertRow(T.contactoEventos, {
    imovel_id: String(imovelId),
    canal,
    utilizador_id: userId ? String(userId) : undefined,
    criado_em: new Date().toISOString(),
  }).catch(() => null);
  return true;
}

export async function getLeadMetrics(imovelId) {
  const [leads, eventos, visitas] = await Promise.all([
    fetchRows(T.leads, [Query.equal("imovel_id", String(imovelId))]),
    fetchRows(T.contactoEventos, [Query.equal("imovel_id", String(imovelId))]).catch(() => []),
    fetchRows(T.visitas, [Query.equal("imovel_id", String(imovelId))]).catch(() => []),
  ]);
  const porCanal = {};
  for (const l of leads) porCanal[l.canal || l.origem || "formulario"] = (porCanal[l.canal || l.origem || "formulario"] || 0) + 1;
  const tempos = leads.filter((l) => l.primeira_resposta_em && l.criado_em).map((l) => new Date(l.primeira_resposta_em) - new Date(l.criado_em));
  return {
    imovel_id: String(imovelId),
    total_leads: leads.length,
    leads_por_estado: ESTADOS_LEAD().reduce((acc, e) => ({ ...acc, [e]: leads.filter((l) => normalizarEstadoLead(l) === e).length }), {}),
    leads_por_canal: porCanal,
    cliques_whatsapp: eventos.filter((e) => e.canal === "whatsapp").length,
    cliques_telefone: eventos.filter((e) => e.canal === "telefone").length,
    visitas: visitas.length,
    tempo_medio_primeira_resposta_horas: tempos.length ? Math.round((tempos.reduce((a, b) => a + b, 0) / tempos.length / 3600000) * 10) / 10 : null,
    taxa_visita_sobre_contactos: leads.length ? Math.round((visitas.length / leads.length) * 1000) / 10 : 0,
  };
  function ESTADOS_LEAD() { return ["novo", "contactado", "negociacao", "visita_marcada", "ganho", "perdido"]; }
}

/** Transição de estado do lead (F03); marca primeira resposta. */
export async function updateLeadEstado(leadId, novoEstado, userId = null) {
  const row = await getRowById(T.leads, String(leadId));
  if (!row) return null;
  if (userId) {
    const owner = row.imovel_id ? await getPropertyOwnerId(row.imovel_id) : null;
    const isDono = String(owner || "") === String(userId);
    const isComprador = String(row.user_id || "") === String(userId);
    if (!isDono && !isComprador) return null;
  }
  const atual = normalizarEstadoLead(row);
  if (!podeTransicionarLead(atual, novoEstado)) throw new Error(`Transição não permitida: ${atual} → ${novoEstado}.`);
  const patch = { estado: novoEstado, tratado: ["contactado", "negociacao", "visita_marcada", "ganho"].includes(novoEstado) };
  if (!row.primeira_resposta_em && novoEstado !== "novo") patch.primeira_resposta_em = new Date().toISOString();
  await patchRow(T.leads, row.$id, patch);
  return { ...row, ...patch, id: row.$id };
}

/** Marca leads parados >48h sem resposta (SLA F03) e notifica responsáveis. */
export async function sinalizarLeadsParados({ horas = 48 } = {}) {
  const leads = await fetchRows(T.leads);
  const limite = Date.now() - horas * 60 * 60 * 1000;
  const parados = leads.filter((l) => normalizarEstadoLead(l) === "novo" && new Date(l.criado_em || 0).getTime() < limite);
  for (const l of parados) {
    const dono = l.imovel_id ? await getPropertyOwnerId(l.imovel_id).catch(() => null) : null;
    if (dono) await criarNotificacao(dono, { evento: "lead_sem_resposta", titulo: "Lead sem resposta", mensagem: `O contacto de ${l.nome || ""} aguarda resposta há mais de ${horas}h.`, payload: { lead_id: String(l.$id) } }).catch(() => {});
  }
  return { sinalizados: parados.length, ids: parados.map((l) => l.$id) };
}

function mapLeadRow(row, property = null) {
  return {
    ...row,
    id: row.$id,
    numeric_id: numericId(row),
    estado: normalizarEstadoLead(row),
    tratado: Boolean(row.tratado) || normalizarEstadoLead(row) !== "novo",
    imovel: property ? { id: numericId(property), titulo: property.titulo } : null,
    imovel_titulo: property?.titulo || null,
  };
}

async function leadsWithProperties(rows) {
  const properties = await fetchRows(T.properties);
  const byId = new Map(properties.map((p) => [String(p.$id), p]));
  return rows.map((l) => mapLeadRow(l, l.imovel_id ? byId.get(String(l.imovel_id)) : null));
}

export async function listLeadsForUser(userId) {
  const uid = String(userId);
  const [leads, properties] = await Promise.all([fetchRows(T.leads), fetchRows(T.properties)]);
  const byId = new Map(properties.map((p) => [String(p.$id), p]));
  return leads
    .filter((l) => {
      const prop = l.imovel_id ? byId.get(String(l.imovel_id)) : null;
      return String(prop?.owner_id || "") === uid || String(l.user_id || "") === uid;
    })
    .map((l) => mapLeadRow(l, l.imovel_id ? byId.get(String(l.imovel_id)) : null))
    .sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")));
}

export async function getReceivedLeads(userId, filtro = "") {
  const uid = String(userId);
  const [leads, properties] = await Promise.all([fetchRows(T.leads), fetchRows(T.properties)]);
  const byId = new Map(properties.map((p) => [String(p.$id), p]));
  const rows = leads.filter((l) => String(byId.get(String(l.imovel_id))?.owner_id || "") === uid);
  const filtrados =
    filtro === "novos" ? rows.filter((l) => normalizarEstadoLead(l) === "novo") : filtro === "tratados" ? rows.filter((l) => normalizarEstadoLead(l) !== "novo") : rows;
  return filtrados
    .map((l) => mapLeadRow(l, byId.get(String(l.imovel_id))))
    .sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")));
}

export async function getSentLeads(userId, filtro = "") {
  const uid = String(userId);
  const rows = await fetchRows(T.leads, [Query.equal("user_id", uid)]);
  const filtrados =
    filtro === "aguardando"
      ? rows.filter((l) => !l.tratado)
      : filtro === "respondidos"
        ? rows.filter((l) => l.tratado)
        : rows;
  return (await leadsWithProperties(filtrados)).sort((a, b) =>
    String(b.criado_em || "").localeCompare(String(a.criado_em || ""))
  );
}

async function leadConversationAccess(leadId, userId) {
  const lead = await getRowById(T.leads, String(leadId));
  if (!lead) return null;
  const uid = String(userId);
  if (String(lead.user_id || "") === uid) return { lead, papel: "comprador" };
  const ownerId = lead.imovel_id ? await getPropertyOwnerId(lead.imovel_id) : null;
  if (String(ownerId || "") === uid) return { lead, papel: "anunciante" };
  return null;
}

export async function listLeadMessages(leadId, userId) {
  const access = await leadConversationAccess(leadId, userId);
  if (!access) return null;
  const rows = await fetchRows(T.leadMessages, [Query.equal("lead_id", String(leadId))]);
  return rows
    .sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")) || String(a.$id).localeCompare(String(b.$id)))
    .map((row) => ({
      id: row.$id,
      lead_id: row.lead_id,
      sender_id: row.sender_id,
      sender_email: row.sender_email,
      sender_name: row.sender_name || "",
      body: row.body,
      created_at: row.created_at,
    }));
}

export async function createLeadMessage({ leadId, userId, email, nome, body }) {
  const access = await leadConversationAccess(leadId, userId);
  if (!access) return null;
  const row = await insertRow(T.leadMessages, {
    lead_id: String(leadId),
    sender_id: String(userId),
    sender_email: String(email || "").trim().toLowerCase(),
    sender_name: String(nome || "").trim().slice(0, 150),
    body: String(body || "").trim().slice(0, 4000),
    created_at: new Date().toISOString(),
  });
  return {
    id: row.$id,
    lead_id: row.lead_id,
    sender_id: row.sender_id,
    sender_email: row.sender_email,
    sender_name: row.sender_name || "",
    body: row.body,
    created_at: row.created_at,
  };
}

export async function markLeadTreated(leadId, userId = null) {
  let row = await getRowById(T.leads, leadId);
  if (!row) {
    const res = await comRetryTransitorio(() =>
      tables().listRows(DATABASE_ID, T.leads, [Query.equal("numeric_id", Number(leadId)), Query.limit(1)])
    );
    row = res.rows[0] || null;
  }
  if (!row) return false;
  if (userId) {
    const owner = await getPropertyOwnerId(row.imovel_id);
    if (String(owner || "") !== String(userId)) return false;
  }
  await patchRow(T.leads, row.$id, { tratado: true });
  return true;
}

// -------------------------------------------------------------
// NOTIFICAÇÕES (outbox, Fase 0) — canal interno funcional; email/whatsapp
// ficam registados como pendentes até haver provedor (decisão §6 do plano).
// -------------------------------------------------------------
export async function criarNotificacao(utilizadorId, { canal = "interno", evento = "geral", titulo = "", mensagem = "", payload = {} } = {}) {
  if (!utilizadorId) return null;
  return insertRow(T.notificacoes, {
    utilizador_id: String(utilizadorId),
    canal,
    evento,
    titulo: titulo || undefined,
    mensagem: mensagem || undefined,
    payload: JSON.stringify(payload || {}),
    estado: "pendente",
    tentativas: 0,
    criado_em: new Date().toISOString(),
  });
}

export async function listNotificacoes(utilizadorId, { apenasNaoLidas = false, limite = 50 } = {}) {
  const rows = await fetchRows(T.notificacoes, [Query.equal("utilizador_id", String(utilizadorId))]);
  return rows
    .filter((r) => !apenasNaoLidas || !r.lida_em)
    .sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")))
    .slice(0, limite)
    .map((r) => { try { return { ...r, id: r.$id, payload: r.payload ? JSON.parse(r.payload) : {} }; } catch { return { ...r, id: r.$id, payload: {} }; } });
}

export async function marcarNotificacaoLida(id, utilizadorId) {
  const row = await getRowById(T.notificacoes, String(id));
  if (!row || String(row.utilizador_id) !== String(utilizadorId)) return false;
  await patchRow(T.notificacoes, row.$id, { lida_em: new Date().toISOString() });
  return true;
}

export async function contarNaoLidas(utilizadorId) {
  const rows = await fetchRows(T.notificacoes, [Query.equal("utilizador_id", String(utilizadorId))]);
  return rows.filter((r) => !r.lida_em).length;
}

/**
 * Processa a outbox: marca internas como entregues; email/whatsapp ficam
 * pendentes (sem provedor) e são devolvidos para inspeção/logs.
 */
export async function processarNotificacoes({ limite = 50 } = {}) {
  const rows = await fetchRows(T.notificacoes, [Query.equal("estado", "pendente")]);
  const lote = rows.slice(0, limite);
  let entregues = 0;
  const semProvedor = [];
  for (const n of lote) {
    const canal = n.canal || "interno";
    if (canal === "interno") {
      await patchRow(T.notificacoes, n.$id, { estado: "enviada", enviada_em: new Date().toISOString(), tentativas: Number(n.tentativas || 0) + 1 });
      entregues++;
    } else {
      semProvedor.push({ id: n.$id, canal, evento: n.evento });
      await patchRow(T.notificacoes, n.$id, { tentativas: Number(n.tentativas || 0) + 1 });
    }
  }
  return { processadas: lote.length, entregues, aguardando_provedor: semProvedor.length, detalhes: semProvedor };
}

// -------------------------------------------------------------
// PESQUISAS GUARDADAS & ALERTAS (F04)
// -------------------------------------------------------------
export async function createSavedSearch(userId, { filtros = {}, canal = "email", frequencia = "diaria" } = {}) {
  const token = crypto.randomBytes(24).toString("hex");
  const row = await insertRow(T.pesquisas, {
    utilizador_id: String(userId),
    filtros: JSON.stringify(filtros),
    canal,
    frequencia,
    ativo: true,
    token_descadastro: token,
    criado_em: new Date().toISOString(),
  });
  return { id: row.$id, token_descadastro: token, ...row };
}

export async function listSavedSearches(userId) {
  const rows = await fetchRows(T.pesquisas, [Query.equal("utilizador_id", String(userId))]);
  return rows.map((r) => { try { return { ...r, id: r.$id, filtros: JSON.parse(r.filtros || "{}") }; } catch { return { ...r, id: r.$id, filtros: {} }; } });
}

export async function deleteSavedSearch(id, userId) {
  const row = await getRowById(T.pesquisas, String(id));
  if (!row || String(row.utilizador_id) !== String(userId)) return false;
  return removeRow(T.pesquisas, row.$id);
}

export async function desativarPesquisaPorToken(token) {
  if (!token) return false;
  const rows = await fetchRows(T.pesquisas, [Query.equal("token_descadastro", String(token))]);
  const row = rows[0];
  if (!row) return false;
  await patchRow(T.pesquisas, row.$id, { ativo: false });
  return true;
}

/** Motor de alertas (F04): nova correspondência, descida de preço em favoritos. */
export async function executarAlertas() {
  const [pesquisas, favoritos, propriedades] = await Promise.all([
    fetchRows(T.pesquisas).catch(() => []),
    fetchRows(T.favorites).catch(() => []),
    fetchRows(T.properties),
  ]);
  const publicados = propriedades.filter((p) => normalizarEstadoImovel(p.estado) === "publicado");
  let alertas = 0;
  const porUtilizador = new Map();
  // correspondências de pesquisas ativas
  for (const s of pesquisas.filter((x) => x.ativo)) {
    let filtros = {};
    try { filtros = JSON.parse(s.filtros || "{}"); } catch {}
    const matches = publicados.filter((p) => {
      if (filtros.tipo && p.tipo !== filtros.tipo) return false;
      if (filtros.preco_max && Number(p.preco) > Number(filtros.preco_max)) return false;
      if (filtros.preco_min && Number(p.preco) < Number(filtros.preco_min)) return false;
      if (filtros.tipologia && p.tipologia !== filtros.tipologia) return false;
      if (filtros.local && !String(p.local || "").toLowerCase().includes(String(filtros.local).toLowerCase())) return false;
      const desde = s.ultimo_envio_em ? new Date(s.ultimo_envio_em).getTime() : 0;
      return new Date(p.criado_em || 0).getTime() > desde;
    });
    if (matches.length) {
      const lista = porUtilizador.get(String(s.utilizador_id)) || [];
      lista.push(...matches.map((m) => ({ tipo: "novo_imovel", imovel_id: String(m.$id), titulo: m.titulo })));
      porUtilizador.set(String(s.utilizador_id), lista);
      await patchRow(T.pesquisas, s.$id, { ultimo_envio_em: new Date().toISOString() });
    }
  }
  // descidas de preço >=5% em favoritos
  const porId = new Map(publicados.map((p) => [String(p.$id), p]));
  for (const f of favoritos) {
    const p = porId.get(String(f.imovel_id));
    if (!p || !(Number(p.preco_anterior) > 0)) continue;
    const queda = (Number(p.preco_anterior) - Number(p.preco)) / Number(p.preco_anterior);
    if (queda >= 0.05) {
      const lista = porUtilizador.get(String(f.user_id)) || [];
      lista.push({ tipo: "descida_preco", imovel_id: String(p.$id), titulo: p.titulo, queda_pct: Math.round(queda * 1000) / 10 });
      porUtilizador.set(String(f.user_id), lista);
    }
  }
  // regra: máx. 1 email/dia -> agrupar por utilizador (canal email pendente sem provedor; interno entregue)
  for (const [uid, itens] of porUtilizador.entries()) {
    await criarNotificacao(uid, { canal: "email", evento: "alerta_resumo", titulo: "Novos imóveis para ti", mensagem: `${itens.length} novidade(s) nas tuas preferências.`, payload: { itens } }).catch(() => {});
    alertas++;
  }
  return { utilizadores_alertados: porUtilizador.size, alertas, detalhe: [...porUtilizador.entries()].map(([uid, itens]) => ({ uid, total: itens.length })) };
}

// -------------------------------------------------------------
// VISITAS (F05)
// -------------------------------------------------------------
export async function pedirVisita({ imovel_id, comprador_id, agente_id = "", lead_id = "", inicio, fim, nota = "" }) {
  const erroJanela = validarJanelaVisita(inicio, fim);
  if (erroJanela) throw new Error(erroJanela);
    const existentesAgente = agente_id ? await fetchRows(T.visitas, [Query.equal("agente_id", String(agente_id))]) : [];
  const existentesImovel = await fetchRows(T.visitas, [Query.equal("imovel_id", String(imovel_id))]);
  if (conflitaVisita(existentesImovel, inicio, fim)) throw new Error("Já existe uma visita para este imóvel nesse horário.");
  if (conflitaVisita(existentesAgente, inicio, fim)) throw new Error("O agente já tem uma visita sobreposta.");
  const ini = new Date(inicio).getTime();
  const mesmoBloco = existentesAgente.filter((v) => ["pedido", "confirmada", "reagendada"].includes(v.estado) && Math.abs(new Date(v.inicio).getTime() - ini) < 2 * 60 * 60 * 1000).length;
  if (mesmoBloco >= 3) throw new Error("Limite de 3 visitas por bloco de 2h atingido.");
  if (agente_id) {
    const bloqueios = await fetchRows(T.bloqueios, [Query.equal("agente_id", String(agente_id))]).catch(() => []);
    const bloqueado = bloqueios.some((b) => ini < new Date(b.ate).getTime() && new Date(fim).getTime() > new Date(b.de).getTime());
    if (bloqueado) throw new Error("Horário bloqueado na agenda do agente.");
  }
  const row = await insertRow(T.visitas, {
    imovel_id: String(imovel_id),
    lead_id: lead_id || undefined,
    comprador_id: String(comprador_id),
    agente_id: agente_id || undefined,
    inicio: new Date(inicio).toISOString(),
    fim: new Date(fim).toISOString(),
    estado: "pedido",
    nota: nota || undefined,
    criado_em: new Date().toISOString(),
  });
  const prop = await getRowById(T.properties, Number(imovel_id)).catch(() => null);
  const destino = agente_id || prop?.agent_id || prop?.owner_id;
  if (destino && String(destino) !== String(comprador_id)) {
    await criarNotificacao(destino, { evento: "visita_pedida", titulo: "Pedido de visita", mensagem: `Nova visita pedida para ${new Date(inicio).toLocaleString("pt-AO")}.`, payload: { visita_id: String(row.$id) } }).catch(() => {});
  }
  return row;
}

export async function listVisitasDoUtilizador(userId) {
  const [comoComprador, comoAgente] = await Promise.all([
    fetchRows(T.visitas, [Query.equal("comprador_id", String(userId))]).catch(() => []),
    fetchRows(T.visitas, [Query.equal("agente_id", String(userId))]).catch(() => []),
  ]);
  const todas = [...comoComprador, ...comoAgente];
  const vistos = new Set();
  return todas.filter((v) => { const k = String(v.$id); if (vistos.has(k)) return false; vistos.add(k); return true; }).sort((a, b) => String(b.inicio || "").localeCompare(String(a.inicio || "")));
}

export async function atualizarVisita(id, novoEstado, userId = null, { motivo = "" } = {}) {
  const row = await getRowById(T.visitas, String(id));
  if (!row) return null;
  if (userId && ![String(row.comprador_id), String(row.agente_id || "")].includes(String(userId))) {
    const dono = row.imovel_id ? await getPropertyOwnerId(row.imovel_id).catch(() => null) : null;
    if (String(dono || "") !== String(userId)) return null;
  }
  const atual = row.estado || "pedido";
  if (!(TRANSICOES_VISITA[atual] || []).includes(novoEstado)) throw new Error(`Transição não permitida: ${atual} → ${novoEstado}.`);
  if (novoEstado === "cancelada" && String(row.comprador_id) === String(userId)) {
    const horas = (new Date(row.inicio).getTime() - Date.now()) / 3600000;
    if (horas < 4) throw new Error("Cancelamento só até 4h antes da visita.");
  }
  const patch = { estado: novoEstado, ...(motivo ? { motivo } : {}) };
  await patchRow(T.visitas, row.$id, patch);
  if (novoEstado === "confirmada" && row.lead_id) {
    await patchRow(T.leads, String(row.lead_id), { estado: "visita_marcada" }).catch(() => {});
  }
  const outro = String(row.comprador_id) === String(userId) ? (row.agente_id || row.imovel_id) : row.comprador_id;
  if (outro) await criarNotificacao(outro, { evento: `visita_${novoEstado}`, titulo: "Visita atualizada", mensagem: `A visita passou para ${novoEstado}.`, payload: { visita_id: String(row.$id) } }).catch(() => {});
  return { ...row, ...patch };
}

export async function criarBloqueioAgenda(agenteId, { de, ate, motivo = "" }) {
  return insertRow(T.bloqueios, { agente_id: String(agenteId), de: new Date(de).toISOString(), ate: new Date(ate).toISOString(), motivo: motivo || undefined, criado_em: new Date().toISOString() });
}

export async function gerarLembretesVisitas() {
  const visitas = await fetchRows(T.visitas).catch(() => []);
  const agora = Date.now();
  let gerados = 0;
  for (const v of visitas.filter((x) => x.estado === "confirmada")) {
    const horas = (new Date(v.inicio).getTime() - agora) / 3600000;
    const janela = (horas > 22 && horas <= 26) || (horas > 1 && horas <= 3);
    if (!janela) continue;
    await criarNotificacao(v.comprador_id, { canal: "email", evento: "visita_lembrete", titulo: "Lembrete de visita", mensagem: `Visita em ${Math.round(horas)}h.`, payload: { visita_id: String(v.$id) } }).catch(() => {});
    gerados++;
  }
  return { gerados };
}

// -------------------------------------------------------------
// DENÚNCIAS (F06)
// -------------------------------------------------------------
export async function criarDenuncia({ imovel_id, autor_id = "", motivo }) {
  if (!String(motivo || "").trim()) throw new Error("Indique o motivo da denúncia.");
  return insertRow(T.denuncias, { imovel_id: String(imovel_id), autor_id: autor_id || undefined, motivo: String(motivo).trim().slice(0, 500), estado: "pendente", criado_em: new Date().toISOString() });
}

export async function listDenuncias(estado = "") {
  const rows = await fetchRows(T.denuncias).catch(() => []);
  return rows.filter((d) => !estado || d.estado === estado).sort((a, b) => String(b.criado_em || "").localeCompare(String(a.criado_em || "")));
}

export async function resolverDenuncia(id, { decisao = "", estado = "resolvida" } = {}) {
  const row = await getRowById(T.denuncias, String(id));
  if (!row) return null;
  await patchRow(T.denuncias, row.$id, { estado, decisao: decisao || undefined });
  return { ...row, estado, decisao };
}

// -------------------------------------------------------------
// BACKOFFICE helpers (F06)
// -------------------------------------------------------------
export async function listUtilizadores({ papel = "", limite = 200 } = {}) {
  const rows = await fetchRows(T.profiles);
  return rows.map(toUser).filter((u) => !papel || u.papel === papel).slice(0, limite);
}

export async function definirPapelUtilizador(userId, papel) {
  if (!PAPEIS.includes(papel)) throw new Error("Papel inválido.");
  const profile = await findProfile(userId);
  if (!profile) return null;
  const updated = await patchRow(T.profiles, profile.$id, { papel });
  return toUser(updated);
}

export async function suspenderUtilizador(userId, suspenso) {
  const profile = await findProfile(userId);
  if (!profile) return null;
  const updated = await patchRow(T.profiles, profile.$id, { suspenso: Boolean(suspenso) });
  return toUser(updated);
}
export async function toggleFavorite(userId, propertyId) {
  const uid = String(userId);
  const pid = String(Number(propertyId));
  const res = await comRetryTransitorio(() =>
    tables().listRows(DATABASE_ID, T.favorites, [
      Query.equal("user_id", uid),
      Query.equal("imovel_id", pid),
      Query.limit(1),
    ])
  );
  const existing = res.rows[0];
  if (existing) {
    await removeRow(T.favorites, existing.$id);
    return { favorited: false };
  }
  await insertRow(T.favorites, { user_id: uid, imovel_id: pid, criado_em: new Date().toISOString() });
  return { favorited: true };
}

export async function getUserFavorites(userId) {
  return getFavoriteProperties(userId);
}

export async function getFavoriteProperties(userId, limit) {
  const uid = String(userId);
  const favorites = (await fetchRows(T.favorites, [Query.equal("user_id", uid)])).sort((a, b) =>
    String(b.criado_em || "").localeCompare(String(a.criado_em || ""))
  );
  const rows = limit ? favorites.slice(0, limit) : favorites;
  if (rows.length === 0) return [];
  const [properties, refs] = await Promise.all([fetchRows(T.properties), lookupTables()]);
  const byId = new Map(properties.map((p) => [String(p.$id), p]));
  return rows
    .map((f) => byId.get(String(f.imovel_id)))
    .filter(Boolean)
    .map((p) => enrich(p, refs));
}

export async function isFavorite(userId, propertyId) {
  if (!userId || !propertyId) return false;
  const res = await comRetryTransitorio(() =>
    tables().listRows(DATABASE_ID, T.favorites, [
      Query.equal("user_id", String(userId)),
      Query.equal("imovel_id", String(Number(propertyId))),
      Query.limit(1),
    ])
  );
  return res.rows.length > 0;
}

export async function getInteractionCounts(imovelIds = []) {
  const ids = new Set(imovelIds.map((id) => String(Number(id))));
  const [favorites, leads] = await Promise.all([fetchRows(T.favorites), fetchRows(T.leads)]);
  const favoritos = new Map();
  const contactos = new Map();
  for (const f of favorites) {
    const key = String(f.imovel_id);
    if (ids.has(key)) favoritos.set(key, (favoritos.get(key) || 0) + 1);
  }
  for (const l of leads) {
    const key = String(l.imovel_id);
    if (ids.has(key)) contactos.set(key, (contactos.get(key) || 0) + 1);
  }
  return { favoritos, contactos };
}

// -------------------------------------------------------------
// NEWSLETTER
// -------------------------------------------------------------
export async function subscribeNewsletter(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) return false;
  try {
    await insertRow(T.newsletter, { email: cleanEmail, criado_em: new Date().toISOString() });
    return true;
  } catch (e) {
    if (isConflict(e)) return true;
    return false;
  }
}

// -------------------------------------------------------------
// FOTOS (galeria)
// -------------------------------------------------------------
export async function getPropertyPhotos(imovelId) {
  const rows = await fetchRows(T.photos, [Query.equal("imovel_id", String(Number(imovelId)))]);
  return rows
    .sort(
      (a, b) =>
        Number(a.ordem || 0) - Number(b.ordem || 0) ||
        String(a.criado_em || "").localeCompare(String(b.criado_em || ""))
    )
    .map((g) => ({ id: numericId(g) ?? g.$id, url: mediaUrl(g.imagem) }));
}

export async function addPropertyPhoto(imovelId, fileId, ordem = 0) {
  return insertRow(T.photos, {
    imovel_id: String(Number(imovelId)),
    imagem: fileId,
    ordem,
    criado_em: new Date().toISOString(),
  });
}

export async function countPropertyPhotos(imovelId) {
  const rows = await fetchRows(T.photos, [Query.equal("imovel_id", String(Number(imovelId)))]);
  return rows.length;
}

export function fileUrl(fileId) {
  return mediaUrl(fileId);
}

// -------------------------------------------------------------
// AUTH & USERS
// -------------------------------------------------------------
function toUser(profile) {
  if (!profile) return null;
  const first = profile.first_name || "";
  const last = profile.last_name || "";
  return {
    id: String(profile.user_id || profile.$id),
    username: profile.username || "",
    email: profile.email || "",
    first_name: first,
    last_name: last,
    nome: profile.nome || `${first} ${last}`.trim() || profile.username || "",
    tipo: profile.tipo || "comprador",
    telefone: profile.telefone || "",
    papel: normalizarPapel(profile),
    is_superuser: normalizarPapel(profile) === "administrador",
    suspenso: Boolean(profile.suspenso),
    telefone_verificado: Boolean(profile.telefone_verificado),
  };
}

async function findProfile(userId) {
  const direct = await getRowById(T.profiles, String(userId));
  if (direct) return direct;
  const res = await comRetryTransitorio(() =>
    tables().listRows(DATABASE_ID, T.profiles, [Query.equal("user_id", String(userId)), Query.limit(1)])
  );
  return res.rows[0] || null;
}

async function findProfileByIdentifier(identifier) {
  const target = String(identifier || "").trim().toLowerCase();
  if (!target) return null;
  const rows = await fetchRows(T.profiles);
  return (
    rows.find((p) => String(p.username || "").toLowerCase() === target) ||
    rows.find((p) => String(p.email || "").toLowerCase() === target) ||
    null
  );
}

export async function getUserByUsernameOrEmail(identifier) {
  return toUser(await findProfileByIdentifier(identifier));
}

export async function getUserById(id) {
  if (!id) return null;
  return toUser(await findProfile(id));
}

export async function authenticateUser(identifier, password) {
  const profile = await findProfileByIdentifier(identifier);
  if (!profile) return null;
  const userId = String(profile.user_id || profile.$id);

  if (profile.email) {
    try {
      const session = await account().createEmailPasswordSession(profile.email, password);
      // A sessão serve apenas para validar a password; a app usa a sua própria cookie.
      try {
        await users().deleteSession(userId, session.$id);
      } catch {}
      if (profile.legacy_password) {
        try {
          await patchRow(T.profiles, profile.$id, { legacy_password: "" });
        } catch {}
      }
      return toUser(profile);
    } catch {}
  }

  if (!verifyDjangoPassword(password, profile.legacy_password)) return null;

  // Migra a password antiga (Django PBKDF2) para o Appwrite no primeiro login.
  try {
    await users().updatePassword(userId, password);
    await patchRow(T.profiles, profile.$id, { legacy_password: "" });
  } catch {
    // Se o Appwrite recusar a password (ex.: demasiado curta), mantém o hash
    // legado para que o login continue a funcionar.
  }
  return toUser(profile);
}

export async function registerUser({
  username,
  email,
  password,
  tipo = "comprador",
  telefone = "",
  first_name = "",
  last_name = "",
}) {
  const existente = (await findProfileByIdentifier(username)) || (await findProfileByIdentifier(email));
  if (existente) throw new Error("Já existe um utilizador com este nome ou email.");

  const nome = `${first_name || ""} ${last_name || ""}`.trim() || username;
  let appUser;
  try {
    appUser = await users().create(ID.unique(), email, undefined, password, nome);
  } catch (e) {
    if (e?.code === 409) throw new Error("Já existe um utilizador com este email.");
    throw new Error(e?.message || "Não foi possível criar a conta.");
  }

  try {
    const profile = await insertRow(
      T.profiles,
      {
        user_id: appUser.$id,
        username,
        first_name,
        last_name,
        nome,
        email,
        tipo,
        telefone,
        created_at: new Date().toISOString(),
      },
      appUser.$id
    );
    return toUser(profile);
  } catch (e) {
    try {
      await users().delete(appUser.$id);
    } catch {}
    throw e;
  }
}

export async function updateUserProfile(userId, { username, first_name, last_name, email, telefone, tipo }) {
  const profile = await findProfile(userId);
  if (!profile) return null;

  if (username !== undefined && username) {
    const outro = (await fetchRows(T.profiles)).find(
      (p) => p.$id !== profile.$id && String(p.username || "").toLowerCase() === String(username).toLowerCase()
    );
    if (outro) throw new Error("Esse nome já está em uso por outra conta.");
  }

  if (email !== undefined && email) {
    const outro = (await fetchRows(T.profiles)).find(
      (p) => p.$id !== profile.$id && String(p.email || "").toLowerCase() === String(email).toLowerCase()
    );
    if (outro) throw new Error("Esse email já está registado noutra conta.");
  }

  const first = first_name !== undefined ? first_name : profile.first_name;
  const last = last_name !== undefined ? last_name : profile.last_name;
  const nome = `${first || ""} ${last || ""}`.trim() || profile.nome || profile.username;

  try {
    if (first_name !== undefined || last_name !== undefined) await users().updateName(profile.user_id, nome);
    if (email !== undefined && email && email !== profile.email) await users().updateEmail(profile.user_id, email);
  } catch (e) {
    throw new Error(e?.message || "Não foi possível atualizar a conta.");
  }

  const patch = {};
  if (username !== undefined) patch.username = username;
  if (first_name !== undefined) patch.first_name = first_name;
  if (last_name !== undefined) patch.last_name = last_name;
  if (email !== undefined) patch.email = email;
  if (telefone !== undefined) patch.telefone = telefone;
  if (tipo !== undefined) patch.tipo = tipo;
  patch.nome = nome;

  const updated = await patchRow(T.profiles, profile.$id, patch);
  return toUser(updated);
}

export async function updateUserTipo(userId, tipo) {
  const profile = await findProfile(userId);
  if (!profile) return null;
  const updated = await patchRow(T.profiles, profile.$id, { tipo });
  return toUser(updated);
}

export async function verifyUserPassword(userId, password) {
  const profile = await findProfile(userId);
  if (!profile) return false;
  if (profile.email) {
    try {
      const session = await account().createEmailPasswordSession(profile.email, password);
      try {
        await users().deleteSession(profile.user_id, session.$id);
      } catch {}
      return true;
    } catch {}
  }
  return verifyDjangoPassword(password, profile.legacy_password);
}

export async function updateUserPassword(userId, newPassword) {
  const profile = await findProfile(userId);
  if (!profile) throw new Error("Conta não encontrada.");
  await users().updatePassword(profile.user_id, newPassword);
  if (profile.legacy_password) await patchRow(T.profiles, profile.$id, { legacy_password: "" });
}

export async function deleteUserAccount(userId) {
  const profile = await findProfile(userId);
  if (!profile) return false;
  const uid = String(profile.user_id || profile.$id);

  const [properties, favorites, leads] = await Promise.all([
    fetchRows(T.properties, [Query.equal("owner_id", uid)]),
    fetchRows(T.favorites, [Query.equal("user_id", uid)]),
    fetchRows(T.leads, [Query.equal("user_id", uid)]),
  ]);

  await Promise.all([
    ...properties.map((p) => patchRow(T.properties, p.$id, { owner_id: "" })),
    ...favorites.map((f) => removeRow(T.favorites, f.$id)),
    ...leads.map((l) => patchRow(T.leads, l.$id, { user_id: "" })),
  ]);

  await removeRow(T.profiles, profile.$id);
  try {
    await users().delete(uid);
  } catch (e) {
    if (!isNotFound(e)) throw e;
  }
  return true;
}

// -------------------------------------------------------------
// CONTADORES / ESTATÍSTICAS
// -------------------------------------------------------------
export async function getUserCounts(userId) {
  const uid = String(userId);
  const [favorites, leads, properties] = await Promise.all([
    fetchRows(T.favorites, [Query.equal("user_id", uid)]),
    fetchRows(T.leads),
    fetchRows(T.properties, [Query.equal("owner_id", uid)]),
  ]);
  const ownedIds = new Set(properties.map((p) => String(p.$id)));
  return {
    n_favoritos: favorites.length,
    n_pedidos: leads.filter((l) => String(l.user_id || "") === uid).length,
    leads_novos: leads.filter((l) => ownedIds.has(String(l.imovel_id)) && !l.tratado).length,
    n_anuncios: properties.length,
  };
}

export async function getOwnerProperties(ownerId, estado = "") {
  const props = await listProperties({ owner_id: String(ownerId), estado: "all", ordem: "recentes" });
  const filtrados = estado ? props.filter((p) => p.estado === estado) : props;
  const { favoritos, contactos } = await getInteractionCounts(filtrados.map((p) => p.numeric_id));
  return filtrados.map((p) => ({
    ...p,
    favoritos_count: favoritos.get(String(p.numeric_id)) || 0,
    leads_count: contactos.get(String(p.numeric_id)) || 0,
  }));
}

export async function getOwnerProperty(ownerId, id) {
  const row = await getRowById(T.properties, Number(id));
  if (!row || String(row.owner_id || "") !== String(ownerId)) return null;
  const refs = await lookupTables();
  const prop = enrich(row, refs);
  const { favoritos, contactos } = await getInteractionCounts([row.$id]);
  prop.favoritos_count = favoritos.get(String(row.$id)) || 0;
  prop.leads_count = contactos.get(String(row.$id)) || 0;
  return prop;
}

export async function getUserStats(userId) {
  const uid = String(userId);
  const [properties, leads, favorites] = await Promise.all([
    fetchRows(T.properties, [Query.equal("owner_id", uid)]),
    fetchRows(T.leads),
    fetchRows(T.favorites, [Query.equal("user_id", uid)]),
  ]);
  const ownedIds = new Set(properties.map((p) => String(p.$id)));
  return {
    total_imoveis: properties.length,
    imoveis_ativos: properties.filter((p) => (p.estado || "publicado") === "publicado").length,
    total_visualizacoes: properties.reduce((s, p) => s + Number(p.views_count || 0), 0),
    total_leads: leads.filter((l) => ownedIds.has(String(l.imovel_id))).length,
    total_favoritos: favorites.length,
  };
}
