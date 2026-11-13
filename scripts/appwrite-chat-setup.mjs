import { Client, TablesDB, TablesDBIndexType, IndexStatus } from "node-appwrite";

try {
  process.loadEnvFile(".env");
} catch {}

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.APPWRITE_DATABASE_ID || "casas_ao";
const tableId = "lead_messages";
const isNotFound = (error) => error?.code === 404;
const isConflict = (error) => error?.code === 409;

if (!endpoint || !projectId || !apiKey) {
  console.error("Appwrite não configurado. Confirme as variáveis do .env sem as imprimir.");
  process.exit(1);
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const tables = new TablesDB(client);

async function ensureTable() {
  try {
    await tables.getTable(databaseId, tableId);
    console.log(`Tabela ${tableId}: já existe.`);
  } catch (error) {
    if (!isNotFound(error)) throw error;
    await tables.createTable(databaseId, tableId, "Mensagens de leads", [], false, true);
    console.log(`Tabela ${tableId}: criada.`);
  }
}

async function ensureColumns() {
  const { columns = [] } = await tables.listColumns(databaseId, tableId);
  const existing = new Set(columns.map((column) => column.key));
  const schema = [
    ["lead_id", 64, true],
    ["sender_id", 64, true],
    ["sender_email", 254, true],
    ["sender_name", 150, false],
    ["body", 4000, true],
  ];

  for (const [key, size, required] of schema) {
    if (existing.has(key)) continue;
    try {
      await tables.createStringColumn(databaseId, tableId, key, size, required);
      console.log(`Coluna ${key}: criada.`);
    } catch (error) {
      if (!isConflict(error)) throw error;
    }
  }

  if (!existing.has("created_at")) {
    try {
      await tables.createDatetimeColumn(databaseId, tableId, "created_at", true);
      console.log("Coluna created_at: criada.");
    } catch (error) {
      if (!isConflict(error)) throw error;
    }
  }

  for (let attempt = 0; attempt < 120; attempt += 1) {
    const result = await tables.listColumns(databaseId, tableId);
    if ((result.columns || []).every((column) => column.status === "available" || column.status === "failed")) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Tempo excedido à espera das colunas de lead_messages.");
}

async function ensureIndex() {
  const { indexes = [] } = await tables.listIndexes(databaseId, tableId);
  if (!indexes.some((index) => index.key === "lead_created_idx")) {
    try {
      await tables.createIndex(databaseId, tableId, "lead_created_idx", TablesDBIndexType.Key, ["lead_id", "created_at"]);
      console.log("Índice lead_created_idx: criado.");
    } catch (error) {
      if (!isConflict(error)) throw error;
    }
  } else {
    console.log("Índice lead_created_idx: já existe.");
  }

  for (let attempt = 0; attempt < 180; attempt += 1) {
    const result = await tables.listIndexes(databaseId, tableId);
    const index = (result.indexes || []).find((item) => item.key === "lead_created_idx");
    if (index?.status === IndexStatus.Available || index?.status === "available") return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Tempo excedido à espera do índice lead_created_idx.");
}

try {
  await ensureTable();
  await ensureColumns();
  await ensureIndex();
  console.log("Esquema de chat por lead pronto.");
} catch (error) {
  console.error("Falha ao criar o esquema de chat:", error.code || "", error.type || "", error.message);
  process.exit(1);
}