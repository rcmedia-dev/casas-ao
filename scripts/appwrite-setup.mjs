/**
 * Cria o esquema do Appwrite (database, coleções, atributos, índices e bucket)
 * e importa os dados existentes do SQLite (db.sqlite3).
 *
 * Uso: node scripts/appwrite-setup.mjs
 * Idempotente: nunca sobrescreve documentos já existentes.
 */
import { DatabaseSync } from "node:sqlite";
import crypto from "node:crypto";
import { existsSync } from "node:fs";
import {
  Client,
  TablesDB,
  Storage,
  Users,
  ID,
  Query,
  Permission,
  Role,
  TablesDBIndexType,
  IndexStatus,
} from "node-appwrite";

try {
  process.loadEnvFile(".env");
} catch {}

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const PROJECT = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const KEY = process.env.APPWRITE_API_KEY;
const DB_ID = process.env.APPWRITE_DATABASE_ID || "casas_ao";
const BUCKET_ID = process.env.APPWRITE_BUCKET_ID || "casas-media";

if (!ENDPOINT || !PROJECT || !KEY) {
  console.error("Faltam variáveis NEXT_PUBLIC_APPWRITE_ENDPOINT / NEXT_PUBLIC_APPWRITE_PROJECT_ID / APPWRITE_API_KEY no .env");
  process.exit(1);
}

const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT).setKey(KEY);
const db = new TablesDB(client);
const storage = new Storage(client);
const users = new Users(client);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isConflict = (e) => e?.code === 409;
const isNotFound = (e) => e?.code === 404;

const S = (key, size, required = false, array = false) => ({ type: "string", key, size, required, array });
const I = (key, required = false) => ({ type: "integer", key, required });
const F = (key, required = false) => ({ type: "float", key, required });
const B = (key, required = false) => ({ type: "boolean", key, required });
const D = (key, required = false) => ({ type: "datetime", key, required });

const SCHEMA = {
  profiles: {
    attributes: [
      S("user_id", 64, true),
      S("username", 150, true),
      S("first_name", 150),
      S("last_name", 150),
      S("nome", 200),
      S("email", 254),
      S("tipo", 20),
      S("telefone", 30),
      S("legacy_password", 512),
      S("created_at", 40),
      S("papel", 24),
      S("verificado_em", 40),
      B("suspenso"),
      B("telefone_verificado"),
    ],
    indexes: [
      { key: "username_idx", type: TablesDBIndexType.Key, columns: ["username"] },
      { key: "user_idx", type: TablesDBIndexType.Key, columns: ["user_id"] },
    ],
  },
  properties: {
    attributes: [
      I("numeric_id", true),
      S("tipo", 20, true),
      F("preco", true),
      S("titulo", 250, true),
      S("local", 200),
      S("tipologia", 10),
      I("quartos"),
      I("wc"),
      I("area"),
      S("img", 1000),
      B("destaque"),
      D("criado_em"),
      S("agent_id", 64),
      S("agency_id", 64),
      S("estado", 20),
      S("owner_id", 64),
      S("telefone_contacto", 30),
      I("views_count"),
      S("foto_capa", 1000),
      S("descricao", 10000),
      S("conservacao", 30),
      S("mobiliario", 30),
      S("feature_ids", 64, false, true),
      B("selo_verificado"),
      S("moderador_id", 64),
      S("nota_correcao", 1000),
      S("motivo_rejeicao", 64),
      D("submetido_em"),
      D("publicado_em"),
      D("expira_em"),
      F("preco_anterior"),
      F("latitude"),
      F("longitude"),
    ],
    indexes: [
      { key: "estado_idx", type: TablesDBIndexType.Key, columns: ["estado"] },
      { key: "owner_idx", type: TablesDBIndexType.Key, columns: ["owner_id"] },
      { key: "destaque_idx", type: TablesDBIndexType.Key, columns: ["destaque"] },
      { key: "criado_idx", type: TablesDBIndexType.Key, columns: ["criado_em"] },
      { key: "numeric_idx", type: TablesDBIndexType.Key, columns: ["numeric_id"] },
    ],
  },
  features: {
    attributes: [S("name", 100, true), S("icon", 100)],
    indexes: [],
  },
  property_photos: {
    attributes: [I("numeric_id"), S("imovel_id", 64, true), S("imagem", 1000, true), I("ordem"), D("criado_em")],
    indexes: [{ key: "imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] }],
  },
  agents: {
    attributes: [
      I("numeric_id", true),
      S("nome", 150, true),
      S("role", 120),
      I("anos_experiencia"),
      S("foto", 1000),
      S("bio", 4000),
      S("especialidades", 250),
      F("rating"),
      I("vendas"),
      S("email", 254),
      S("telefone", 30),
    ],
    indexes: [],
  },
  agencies: {
    attributes: [
      I("numeric_id", true),
      S("nome", 150, true),
      S("cidade", 120),
      I("total_imoveis"),
      F("rating"),
      I("reviews"),
      S("descricao", 4000),
      S("email", 254),
      S("morada", 300),
      S("site", 500),
      S("telefone", 30),
    ],
    indexes: [],
  },
  posts: {
    attributes: [
      I("numeric_id", true),
      S("cat", 50),
      S("titulo", 300, true),
      S("excerpt", 1000),
      S("img", 1000),
      S("autor", 150),
      S("data", 50),
      S("leitura", 20),
      S("criado_em", 40),
      S("conteudo", 20000),
    ],
    indexes: [],
  },
  faqs: {
    attributes: [I("numeric_id", true), S("pergunta", 1000, true), S("resposta", 5000, true), I("ordem")],
    indexes: [],
  },
  locations: {
    attributes: [
      I("numeric_id", true),
      I("parent_id"),
      S("nivel", 20, true),
      S("nome", 150, true),
      S("slug", 150),
      B("destaque"),
    ],
    indexes: [
      { key: "parent_idx", type: TablesDBIndexType.Key, columns: ["parent_id"] },
      { key: "nivel_idx", type: TablesDBIndexType.Key, columns: ["nivel"] },
    ],
  },
  leads: {
    attributes: [
      I("numeric_id"),
      S("nome", 150, true),
      S("email", 254, true),
      S("telefone", 30),
      S("mensagem", 5000),
      S("origem", 30),
      D("criado_em"),
      S("imovel_id", 64),
      B("tratado"),
      S("user_id", 64),
      S("estado", 30),
      S("canal", 30),
      S("agente_id", 64),
      D("primeira_resposta_em"),
      S("campanha", 100),
      S("deduplicado_de", 64),
    ],
    indexes: [
      { key: "lead_user_idx", type: TablesDBIndexType.Key, columns: ["user_id"] },
      { key: "lead_imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] },
      { key: "lead_estado_idx", type: TablesDBIndexType.Key, columns: ["estado"] },
    ],
  },
  lead_messages: {
    attributes: [
      S("lead_id", 64, true),
      S("sender_id", 64, true),
      S("sender_email", 254),
      S("sender_name", 150),
      S("body", 4000, true),
      S("created_at", 40),
    ],
    indexes: [{ key: "lead_msg_idx", type: TablesDBIndexType.Key, columns: ["lead_id"] }],
  },
  propriedade_eventos: {
    attributes: [
      S("imovel_id", 64, true),
      S("de_estado", 30),
      S("para_estado", 30, true),
      S("autor_id", 64),
      S("papel", 24),
      S("nota", 1000),
      S("motivo", 64),
      S("criado_em", 40),
    ],
    indexes: [
      { key: "evento_imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] },
      { key: "evento_data_idx", type: TablesDBIndexType.Key, columns: ["criado_em"] },
    ],
  },
  notificacoes: {
    attributes: [
      S("utilizador_id", 64, true),
      S("canal", 20, true),
      S("evento", 64),
      S("titulo", 250),
      S("mensagem", 1000),
      S("payload", 5000),
      S("estado", 20, true),
      I("tentativas"),
      D("enviada_em"),
      D("lida_em"),
      S("criado_em", 40),
    ],
    indexes: [
      { key: "notif_user_idx", type: TablesDBIndexType.Key, columns: ["utilizador_id"] },
      { key: "notif_estado_idx", type: TablesDBIndexType.Key, columns: ["estado"] },
    ],
  },
  pesquisas_guardadas: {
    attributes: [
      S("utilizador_id", 64, true),
      S("filtros", 2000, true),
      S("canal", 20),
      S("frequencia", 20),
      B("ativo"),
      S("token_descadastro", 128),
      S("ultimo_envio_em", 40),
      S("criado_em", 40),
    ],
    indexes: [{ key: "pesquisa_user_idx", type: TablesDBIndexType.Key, columns: ["utilizador_id"] }],
  },
  contacto_eventos: {
    attributes: [
      S("imovel_id", 64, true),
      S("canal", 30, true),
      S("utilizador_id", 64),
      S("criado_em", 40),
    ],
    indexes: [{ key: "contacto_imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] }],
  },
  visitas: {
    attributes: [
      S("imovel_id", 64, true),
      S("lead_id", 64),
      S("comprador_id", 64, true),
      S("agente_id", 64),
      D("inicio", true),
      D("fim", true),
      S("estado", 24, true),
      S("motivo", 500),
      S("nota", 1000),
      S("criado_em", 40),
    ],
    indexes: [
      { key: "visita_imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] },
      { key: "visita_agente_idx", type: TablesDBIndexType.Key, columns: ["agente_id"] },
      { key: "visita_comprador_idx", type: TablesDBIndexType.Key, columns: ["comprador_id"] },
      { key: "visita_inicio_idx", type: TablesDBIndexType.Key, columns: ["inicio"] },
    ],
  },
  agenda_bloqueios: {
    attributes: [S("agente_id", 64, true), D("de", true), D("ate", true), S("motivo", 250), S("criado_em", 40)],
    indexes: [{ key: "bloqueio_agente_idx", type: TablesDBIndexType.Key, columns: ["agente_id"] }],
  },
  denuncias: {
    attributes: [
      S("imovel_id", 64, true),
      S("autor_id", 64),
      S("motivo", 500, true),
      S("estado", 24, true),
      S("decisao", 64),
      S("criado_em", 40),
    ],
    indexes: [{ key: "denuncia_imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] }],
  },
  favorites: {
    attributes: [I("numeric_id"), S("user_id", 64, true), S("imovel_id", 64, true), D("criado_em")],
    indexes: [
      { key: "fav_user_idx", type: TablesDBIndexType.Key, columns: ["user_id"] },
      { key: "fav_imovel_idx", type: TablesDBIndexType.Key, columns: ["imovel_id"] },
    ],
  },
  newsletter: {
    attributes: [S("email", 254, true), D("criado_em")],
    indexes: [{ key: "email_unq", type: TablesDBIndexType.Unique, columns: ["email"] }],
  },
  geocache: {
    attributes: [S("chave", 200, true), F("lat"), F("lng"), D("criado_em")],
    indexes: [{ key: "chave_unq", type: TablesDBIndexType.Unique, columns: ["chave"] }],
  },
};

function iso(value) {
  if (!value) return undefined;
  const s = String(value);
  const normalized = /T/.test(s) ? s : s.replace(" ", "T");
  const withZone = /(Z|[+-]\d\d:?\d\d)$/.test(normalized) ? normalized : `${normalized}Z`;
  const d = new Date(withZone);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0)));

async function ensureDatabase() {
  try {
    await db.get(DB_ID);
    console.log(`database ${DB_ID}: já existe`);
  } catch (e) {
    if (!isNotFound(e)) throw e;
    await db.create(DB_ID, "Casas.ao");
    console.log(`database ${DB_ID}: criado`);
  }
}

async function ensureTable(id, name) {
  try {
    await db.getTable(DB_ID, id);
    console.log(`tabela ${id}: já existe`);
  } catch (e) {
    if (!isNotFound(e)) throw e;
    await db.createTable(DB_ID, id, name, [], false, true);
    console.log(`tabela ${id}: criada`);
  }
}

async function ensureColumns(tableId, attributes) {
  let columns = [];
  try {
    columns = (await db.listColumns(DB_ID, tableId)).columns || [];
  } catch {}
  const existing = new Set(columns.map((c) => c.key));
  for (const attr of attributes) {
    if (existing.has(attr.key)) continue;
    const { key, required } = attr;
    try {
      if (attr.type === "string") await db.createStringColumn(DB_ID, tableId, key, attr.size, required, undefined, attr.array);
      else if (attr.type === "integer") await db.createIntegerColumn(DB_ID, tableId, key, required);
      else if (attr.type === "float") await db.createFloatColumn(DB_ID, tableId, key, required);
      else if (attr.type === "boolean") await db.createBooleanColumn(DB_ID, tableId, key, required);
      else if (attr.type === "datetime") await db.createDatetimeColumn(DB_ID, tableId, key, required);
      console.log(`  coluna ${tableId}.${key}: criada`);
    } catch (e) {
      if (!isConflict(e)) throw e;
    }
  }
}

async function waitColumns(tableId) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const { columns } = await db.listColumns(DB_ID, tableId);
    if (columns.every((c) => c.status === "available" || c.status === "failed")) return;
    await sleep(500);
  }
  console.warn(`  aviso: colunas de ${tableId} ainda a processar`);
}

async function ensureIndexes(tableId, indexes) {
  let existing = [];
  try {
    existing = (await db.listIndexes(DB_ID, tableId)).indexes || [];
  } catch {}
  for (const idx of indexes) {
    if (existing.some((i) => i.key === idx.key)) continue;
    try {
      await db.createIndex(DB_ID, tableId, idx.key, idx.type, idx.columns);
      console.log(`  índice ${tableId}.${idx.key}: criado`);
    } catch (e) {
      if (!isConflict(e)) console.warn(`  índice ${tableId}.${idx.key}: ${e.message}`);
    }
  }
}

async function waitIndexes(tableId) {
  for (let attempt = 0; attempt < 180; attempt++) {
    const { indexes } = await db.listIndexes(DB_ID, tableId);
    if (indexes.every((i) => i.status === IndexStatus.Available || i.status === "failed")) return;
    await sleep(500);
  }
  console.warn(`  aviso: índices de ${tableId} ainda a processar`);
}

async function ensureBucket() {
  try {
    await storage.getBucket(BUCKET_ID);
    console.log(`bucket ${BUCKET_ID}: já existe`);
  } catch (e) {
    if (!isNotFound(e)) throw e;
    await storage.createBucket(
      BUCKET_ID,
      "Casas.ao media",
      [Permission.read(Role.any()), Permission.create(Role.users()), Permission.update(Role.users()), Permission.delete(Role.users())],
      false,
      true,
      20 * 1024 * 1024,
      ["jpg", "jpeg", "png", "webp", "avif", "gif"],
      undefined,
      false,
      false,
      true
    );
    console.log(`bucket ${BUCKET_ID}: criado`);
  }
}

async function createIfMissing(tableId, rowId, data) {
  try {
    await db.createRow(DB_ID, tableId, rowId, compact(data));
    return "created";
  } catch (e) {
    if (isConflict(e)) return "exists";
    throw e;
  }
}

async function seed() {
  if (!existsSync("db.sqlite3")) {
    console.log("db.sqlite3 não encontrado — seed omitido (esquema aplicado).");
    return;
  }
  const sqlite = new DatabaseSync("db.sqlite3");

  // Features
  for (const f of sqlite.prepare("SELECT * FROM core_feature").all()) {
    await createIfMissing("features", String(f.id), { name: f.name, icon: f.icon });
  }

  // Agents
  for (const a of sqlite.prepare("SELECT * FROM core_agent").all()) {
    await createIfMissing("agents", String(a.id), {
      numeric_id: a.id,
      nome: a.nome,
      role: a.role,
      anos_experiencia: a.anos_experiencia,
      foto: a.foto,
      bio: a.bio,
      especialidades: a.especialidades,
      rating: a.rating,
      vendas: a.vendas,
      email: a.email,
      telefone: a.telefone,
    });
  }

  // Agencies
  for (const a of sqlite.prepare("SELECT * FROM core_agency").all()) {
    await createIfMissing("agencies", String(a.id), {
      numeric_id: a.id,
      nome: a.nome,
      cidade: a.cidade,
      total_imoveis: a.total_imoveis,
      rating: a.rating,
      reviews: a.reviews,
      descricao: a.descricao,
      email: a.email,
      morada: a.morada,
      site: a.site,
      telefone: a.telefone,
    });
  }

  // Locations
  for (const l of sqlite.prepare("SELECT * FROM core_location").all()) {
    await createIfMissing("locations", String(l.id), {
      numeric_id: l.id,
      parent_id: l.parent_id ?? undefined,
      nivel: l.nivel,
      nome: l.nome,
      slug: l.slug,
      destaque: Boolean(l.destaque),
    });
  }

  // Blog posts
  for (const p of sqlite.prepare("SELECT * FROM core_post").all()) {
    await createIfMissing("posts", String(p.id), {
      numeric_id: p.id,
      cat: p.cat,
      titulo: p.titulo,
      excerpt: p.excerpt,
      img: p.img,
      autor: p.autor,
      data: p.data,
      leitura: p.leitura,
      criado_em: iso(p.criado_em),
    });
  }

  // FAQs
  for (const f of sqlite.prepare("SELECT * FROM core_faq").all()) {
    await createIfMissing("faqs", String(f.id), {
      numeric_id: f.id,
      pergunta: f.pergunta,
      resposta: f.resposta,
      ordem: f.ordem,
    });
  }

  // Properties (with feature_ids array)
  const featuresByProperty = new Map();
  for (const row of sqlite.prepare("SELECT property_id, feature_id FROM core_property_features").all()) {
    const key = String(row.property_id);
    if (!featuresByProperty.has(key)) featuresByProperty.set(key, []);
    featuresByProperty.get(key).push(String(row.feature_id));
  }

  for (const p of sqlite.prepare("SELECT * FROM core_property").all()) {
    await createIfMissing("properties", String(p.id), {
      numeric_id: p.id,
      tipo: p.tipo,
      preco: Number(p.preco) || 0,
      titulo: p.titulo,
      local: p.local,
      tipologia: p.tipologia,
      quartos: p.quartos,
      wc: p.wc,
      area: p.area,
      img: p.img,
      destaque: Boolean(p.destaque),
      criado_em: iso(p.criado_em),
      agent_id: p.agent_id ? String(p.agent_id) : undefined,
      agency_id: p.agency_id ? String(p.agency_id) : undefined,
      estado: p.estado,
      owner_id: p.owner_id ? `u${p.owner_id}` : undefined,
      telefone_contacto: p.telefone_contacto,
      views_count: p.views_count,
      foto_capa: p.foto_capa,
      descricao: p.descricao,
      conservacao: p.conservacao,
      mobiliario: p.mobiliario,
      feature_ids: featuresByProperty.get(String(p.id)) || [],
    });
  }

  // Property photos
  for (const g of sqlite.prepare("SELECT * FROM core_propertyfoto").all()) {
    await createIfMissing("property_photos", String(g.id), {
      numeric_id: g.id,
      imovel_id: String(g.imovel_id),
      imagem: g.imagem,
      ordem: g.ordem,
      criado_em: iso(g.criado_em),
    });
  }

  // Leads
  for (const l of sqlite.prepare("SELECT * FROM core_lead").all()) {
    await createIfMissing("leads", String(l.id), {
      numeric_id: l.id,
      nome: l.nome,
      email: l.email || "sem-email@casas.ao",
      telefone: l.telefone,
      mensagem: l.mensagem,
      origem: l.origem,
      criado_em: iso(l.criado_em),
      imovel_id: l.imovel_id ? String(l.imovel_id) : undefined,
      tratado: Boolean(l.tratado),
      user_id: l.user_id ? `u${l.user_id}` : undefined,
    });
  }

  // Favorites
  for (const f of sqlite.prepare("SELECT * FROM core_favorite").all()) {
    await createIfMissing("favorites", String(f.id), {
      numeric_id: f.id,
      user_id: `u${f.user_id}`,
      imovel_id: String(f.imovel_id),
      criado_em: iso(f.criado_em),
    });
  }

  // Newsletter
  let nl = 0;
  for (const n of sqlite.prepare("SELECT * FROM core_newslettersub").all()) {
    const r = await createIfMissing("newsletter", ID.unique(), { email: n.email, criado_em: iso(n.criado_em) });
    if (r === "created") nl++;
  }
  if (nl) console.log(`newsletter: ${nl} subscritores importados`);

  // Geocache
  for (const g of sqlite.prepare("SELECT * FROM core_geocache").all()) {
    await createIfMissing("geocache", ID.unique(), {
      chave: String(g.chave).toLowerCase(),
      lat: g.lat ?? undefined,
      lng: g.lng ?? undefined,
      criado_em: iso(g.criado_em) || new Date().toISOString(),
    });
  }

  // Users + profiles (passwords legacy verificadas no login e migradas para o Appwrite)
  const sqliteUsers = sqlite.prepare("SELECT * FROM auth_user").all();
  let createdUsers = 0;
  for (const u of sqliteUsers) {
    const userId = `u${u.id}`;
    const profile = sqlite.prepare("SELECT * FROM core_profile WHERE user_id = ?").get(u.id);
    const email = u.email || `${u.username.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "") || "user"}@legacy.casas.ao`;
    let appUser = null;
    try {
      appUser = await users.get(userId);
    } catch (e) {
      if (!isNotFound(e)) throw e;
      appUser = await users.create(userId, email, undefined, crypto.randomBytes(24).toString("base64url"), u.username);
      createdUsers++;
    }
    const existingProfile = await db
      .listRows(DB_ID, "profiles", [Query.equal("user_id", userId), Query.limit(1)])
      .then((r) => r.rows[0])
      .catch(() => null);
    if (!existingProfile) {
      await db.createRow(
        DB_ID,
        "profiles",
        appUser.$id,
        compact({
          user_id: userId,
          username: u.username,
          first_name: u.first_name,
          last_name: u.last_name,
          nome: `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.username,
          email: u.email || email,
          tipo: profile?.tipo || "comprador",
          telefone: profile?.telefone || "",
          legacy_password: u.password || undefined,
          created_at: iso(u.date_joined),
        })
      );
    }
  }
  if (createdUsers) console.log(`users: ${createdUsers} contas criadas (password antiga migra no primeiro login)`);
}

async function main() {
  console.log(`Appwrite: ${ENDPOINT} · projeto ${PROJECT}`);
  await ensureDatabase();
  for (const [id, spec] of Object.entries(SCHEMA)) {
    await ensureTable(id, id);
    await ensureColumns(id, spec.attributes);
  }
  for (const [id, spec] of Object.entries(SCHEMA)) {
    await waitColumns(id);
    if (spec.indexes.length) await ensureIndexes(id, spec.indexes);
  }
  for (const [id, spec] of Object.entries(SCHEMA)) {
    if (spec.indexes.length) await waitIndexes(id);
  }
  await ensureBucket();
  await seed();
  console.log("Esquema e migração concluídos.");
}

main().catch((e) => {
  console.error("Falhou:", e.code || "", e.type || "", e.message);
  process.exit(1);
});
