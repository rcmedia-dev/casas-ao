import { Client, TablesDB, Storage, Users, Account } from "node-appwrite";

export const APPWRITE_ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
export const APPWRITE_PROJECT = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
export const DATABASE_ID = process.env.APPWRITE_DATABASE_ID || "casas_ao";
export const BUCKET_ID = process.env.APPWRITE_BUCKET_ID || "casas-media";

/**
 * Verdadeiro só quando endpoint, projeto e API key existem no ambiente
 * (.env.local). Sem isto, as rotas de leitura usam o snapshot local
 * (src/data.js) em desenvolvimento — ver useLocalData em db.js.
 */
export function isAppwriteConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT &&
      process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID &&
      process.env.APPWRITE_API_KEY
  );
}

/** Fallback de leitura apenas fora de produção; em produção falha como antes. */
export function useLocalData() {
  return !isAppwriteConfigured() && process.env.NODE_ENV !== "production";
}

let _admin = null;
let _public = null;

function baseClient() {
  if (!APPWRITE_ENDPOINT || !APPWRITE_PROJECT) {
    throw new Error("Appwrite não configurado: defina NEXT_PUBLIC_APPWRITE_ENDPOINT e NEXT_PUBLIC_APPWRITE_PROJECT_ID no .env");
  }
  return new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT);
}

/** Cliente com API key — apenas em código de servidor. */
export function adminClient() {
  if (!_admin) {
    const key = process.env.APPWRITE_API_KEY;
    if (!key) throw new Error("Appwrite não configurado: falta APPWRITE_API_KEY no .env");
    _admin = baseClient().setKey(key);
  }
  return _admin;
}

/** Cliente sem privilégios, usado para validar credenciais (sessões de login). */
export function publicClient() {
  if (!_public) _public = baseClient();
  return _public;
}

export const tables = () => new TablesDB(adminClient());
export const users = () => new Users(adminClient());
export const storage = () => new Storage(adminClient());
export const account = () => new Account(publicClient());

export function publicFileUrl(fileId) {
  return `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${fileId}/view?project=${APPWRITE_PROJECT}`;
}
