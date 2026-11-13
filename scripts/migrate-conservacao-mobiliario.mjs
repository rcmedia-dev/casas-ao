/**
 * Migração: adiciona colunas de filtro da especificação funcional §3.2
 * (estado de conservação e mobiliário) a core_property, se não existirem.
 * Uso: node scripts/migrate-conservacao-mobiliario.mjs
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import process from "node:process";

const db = new DatabaseSync(path.join(process.cwd(), "db.sqlite3"));

const cols = db.prepare("PRAGMA table_info(core_property)").all().map((c) => c.name);
if (!cols.includes("conservacao")) {
  db.exec("ALTER TABLE core_property ADD COLUMN conservacao varchar(30) NULL");
  console.log("core_property: coluna conservacao adicionada");
} else {
  console.log("core_property: conservacao já existe");
}
if (!cols.includes("mobiliario")) {
  db.exec("ALTER TABLE core_property ADD COLUMN mobiliario varchar(30) NULL");
  console.log("core_property: coluna mobiliario adicionada");
} else {
  console.log("core_property: mobiliario já existe");
}
db.close();
