/**
 * Camada de dados da aplicação, suportada pelo Appwrite (TablesDB + Users + Storage).
 *
 * Os IDs públicos (URLs /imovel/20, /agente/3, ...) mantêm-se numéricos: cada
 * linha guarda o seu `numeric_id` e o `$id` da linha é a representação decimal
 * desse mesmo número. As linhas criadas na aplicação seguem a mesma regra.
 */
import crypto from "node:crypto";
import { Query, ID } from "node-appwrite";
import { tables, users, account, DATABASE_ID, publicFileUrl } from "./appwrite.js";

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
};

const PAGE = 100;
const isNotFound = (e) => e?.code === 404;
const isConflict = (e) => e?.code === 409;

function compact(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0))
  );
}

function numericId(row) {
  const n = Number(row?.numeric_id);
  if (Number.isFinite(n) && n > 0) return n;
  const fromId = Number(row?.$id);
  return Number.isFinite(fromId) ? fromId : null;
}

/** Lista todas as linhas de uma tabela, paginando em blocos de 100. */
export async function fetchRows(tableId, queries = []) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE) {
    const res = await tables().listRows(DATABASE_ID, tableId, [
      ...queries,
      Query.orderAsc("$id"),
      Query.limit(PAGE),
      Query.offset(offset),
    ]);
    rows.push(...res.rows);
    if (res.rows.length < PAGE) break;
  }
  return rows;
}

export async function getRowById(tableId, rowId) {
  try {
    return await tables().getRow(DATABASE_ID, tableId, String(rowId));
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
      badge: true,
      level: "contact_verified",
    },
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
    estado: row.estado || "publicado",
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

  if (estado && estado !== "all") rows = rows.filter((r) => (r.estado || "publicado") === estado);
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
  const res = await tables().listRows(DATABASE_ID, tableId, [Query.orderDesc(column), Query.limit(1)]);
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
      estado: data.estado || "publicado",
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

export async function updateProperty(id, data, ownerId = null) {
  const existing = await getRowById(T.properties, Number(id));
  if (!existing) return null;
  if (ownerId && String(existing.owner_id || "") !== String(ownerId)) return null;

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

  await patchRow(T.properties, existing.$id, patch);
  return getPropertyById(existing.$id);
}

export async function deleteProperty(id, ownerId = null) {
  const row = await getRowById(T.properties, Number(id));
  if (!row) return false;
  if (ownerId && String(row.owner_id || "") !== String(ownerId)) return false;
  await removePropertyData(row.$id);
  return true;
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
  const key = String(chave).toLowerCase();
  const res = await tables().listRows(DATABASE_ID, T.geocache, [Query.equal("chave", key), Query.limit(1)]);
  return res.rows[0] || null;
}

export async function setGeocache(chave, lat, lng) {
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
}) {
  const row = await insertRow(T.leads, {
    nome,
    email: email || "sem-email@casas.ao",
    telefone,
    mensagem,
    origem,
    criado_em: new Date().toISOString(),
    imovel_id: imovel_id ? String(imovel_id) : undefined,
    tratado: false,
    user_id: user_id ? String(user_id) : undefined,
  });
  return row.$id;
}

function mapLeadRow(row, property = null) {
  return {
    ...row,
    id: row.$id,
    numeric_id: numericId(row),
    tratado: Boolean(row.tratado),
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
    filtro === "novos" ? rows.filter((l) => !l.tratado) : filtro === "tratados" ? rows.filter((l) => l.tratado) : rows;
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
    const res = await tables().listRows(DATABASE_ID, T.leads, [
      Query.equal("numeric_id", Number(leadId)),
      Query.limit(1),
    ]);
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
// FAVORITOS
// -------------------------------------------------------------
export async function toggleFavorite(userId, propertyId) {
  const uid = String(userId);
  const pid = String(Number(propertyId));
  const res = await tables().listRows(DATABASE_ID, T.favorites, [
    Query.equal("user_id", uid),
    Query.equal("imovel_id", pid),
    Query.limit(1),
  ]);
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
  const res = await tables().listRows(DATABASE_ID, T.favorites, [
    Query.equal("user_id", String(userId)),
    Query.equal("imovel_id", String(Number(propertyId))),
    Query.limit(1),
  ]);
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
    is_superuser: false,
  };
}

async function findProfile(userId) {
  const direct = await getRowById(T.profiles, String(userId));
  if (direct) return direct;
  const res = await tables().listRows(DATABASE_ID, T.profiles, [
    Query.equal("user_id", String(userId)),
    Query.limit(1),
  ]);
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
