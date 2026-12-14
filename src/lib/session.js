import { cookies } from "next/headers";
import crypto from "node:crypto";
import { getUserById } from "./db.js";
import { papelDoUtilizador, temPapel } from "./regras.js";

export { papelDoUtilizador, temPapel };

const COOKIE_NAME = "casas_session";
const SECRET =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === "production" ? "" : "casas-ao-secret-key-super-secure-2026");
if (process.env.NODE_ENV === "production" && !SECRET) {
  throw new Error("SESSION_SECRET em falta: defina a variável no ambiente de produção.");
}

function sign(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${signature}`;
}

function verify(token) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, signature] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  if (signature !== expected) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf-8"));
  } catch {
    return null;
  }
}

export async function setSessionUser(user) {
  const cookieStore = await cookies();
  const token = sign({
    id: user.id,
    username: user.username,
    email: user.email,
    tipo: user.tipo,
  });
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 dias
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const payload = verify(token);
  if (!payload || !payload.id) return null;
  const user = await getUserById(payload.id);
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    nome: `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    tipo: user.tipo || "comprador",
    telefone: user.telefone || "",
    papel: papelDoUtilizador(user),
    is_superuser: papelDoUtilizador(user) === "administrador",
    suspenso: Boolean(user.suspenso),
  };
}
