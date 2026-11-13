/**
 * Migração MVP (espec. funcional §3.1 e §3.3):
 *  - core_location: hierarquia de localizações (província → município →
 *    distrito/comuna → bairro → urbanização/centralidade).
 *  - core_geocache: cache persistente de coordenadas para o mapa de resultados.
 * Uso: node scripts/migrate-mvp-mapa-localizacoes.mjs
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import process from "node:process";

const db = new DatabaseSync(path.join(process.cwd(), "db.sqlite3"));

db.exec(`
  CREATE TABLE IF NOT EXISTS core_location (
    id integer NOT NULL PRIMARY KEY AUTOINCREMENT,
    parent_id integer NULL REFERENCES core_location (id),
    nivel varchar(20) NOT NULL,
    nome varchar(120) NOT NULL,
    slug varchar(120) NOT NULL UNIQUE,
    destaque bool NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS core_geocache (
    chave varchar(200) NOT NULL PRIMARY KEY,
    lat real NULL,
    lng real NULL,
    criado_em datetime NOT NULL
  );
`);

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const ARVORE = [
  {
    nome: "Luanda",
    nivel: "provincia",
    destaque: true,
    filhos: [
      {
        nome: "Luanda",
        nivel: "municipio",
        filhos: [
          { nome: "Ingombota", nivel: "distrito" },
          { nome: "Maianga", nivel: "distrito" },
          { nome: "Rangel", nivel: "distrito" },
          { nome: "Maculusso", nivel: "bairro" },
          { nome: "Ilha", nivel: "bairro" },
          { nome: "Miramar", nivel: "bairro" },
        ],
      },
      {
        nome: "Belas",
        nivel: "municipio",
        filhos: [
          { nome: "Talatona", nivel: "urbanizacao", destaque: true },
          { nome: "Kilamba", nivel: "urbanizacao", destaque: true },
        ],
      },
      {
        nome: "Viana",
        nivel: "municipio",
        filhos: [{ nome: "Viana", nivel: "bairro" }],
      },
    ],
  },
  {
    nome: "Benguela",
    nivel: "provincia",
    destaque: true,
    filhos: [
      {
        nome: "Benguela",
        nivel: "municipio",
        filhos: [{ nome: "Baía Azul", nivel: "bairro" }],
      },
      {
        nome: "Lobito",
        nivel: "municipio",
        filhos: [{ nome: "Lobito Jardim", nivel: "bairro" }],
      },
    ],
  },
  {
    nome: "Cabinda",
    nivel: "provincia",
    destaque: true,
    filhos: [
      {
        nome: "Cabinda",
        nivel: "municipio",
        filhos: [{ nome: "Centro", nivel: "bairro" }],
      },
    ],
  },
  {
    nome: "Huíla",
    nivel: "provincia",
    filhos: [
      {
        nome: "Lubango",
        nivel: "municipio",
        filhos: [{ nome: "Comandante Gika", nivel: "bairro" }],
      },
    ],
  },
];

function inserirNivel(no, parentId, parentSlug) {
  const slug = parentSlug ? `${parentSlug}-${slugify(no.nome)}` : slugify(no.nome);
  const existing = db.prepare("SELECT id FROM core_location WHERE slug = ?").get(slug);
  if (existing) return existing.id;
  const res = db
    .prepare("INSERT INTO core_location (parent_id, nivel, nome, slug, destaque) VALUES (?, ?, ?, ?, ?)")
    .run(parentId, no.nivel, no.nome, slug, no.destaque ? 1 : 0);
  const id = Number(res.lastInsertRowid);
  for (const filho of no.filhos || []) inserirNivel(filho, id, slug);
  return id;
}

// Re-seed idempotente: dados apenas de inventário, sem FKs a partir do resto da DB.
db.exec("DELETE FROM core_location;");
for (const prov of ARVORE) inserirNivel(prov, null, null);

const n = db.prepare("SELECT count(*) AS c FROM core_location").get().c;
console.log(`core_location: ${n} localizações`);
console.log("core_geocache: tabela criada/verificada");
db.close();
