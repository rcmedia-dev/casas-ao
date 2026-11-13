/**
 * Testes da camada de dados da pesquisa (espec. funcional §3.1–§3.3).
 * Corre com Node puro porque o vitest não resolve o builtin node:sqlite.
 * Uso: node scripts/test-db.mjs
 */
import assert from "node:assert/strict";
import {
  CATEGORIAS,
  mapCategory,
  queryProperties,
  listLocations,
  getLocationTree,
  localNamesForLocation,
  getGeocache,
  setGeocache,
} from "../src/lib/db.js";

const TIPOS_ESPEC = [
  "moradia",
  "apartamento",
  "vivenda",
  "terreno",
  "loja",
  "escritorio",
  "armazem",
  "outros",
];

// §3.1 — tipos de imóvel completos
for (const tipo of TIPOS_ESPEC) {
  assert.ok(CATEGORIAS.includes(tipo), `CATEGORIAS deve conter ${tipo}`);
}

assert.equal(mapCategory("T2", "Moradia T2 no Talatona"), "moradia");
assert.equal(mapCategory("T3", "Vivenda independente no Miramar"), "vivenda");
assert.equal(mapCategory("", "Terreno para construção no Kilamba"), "terreno");
assert.equal(mapCategory("", "Loja no Ingombota"), "loja");
assert.equal(mapCategory("", "Armazém na Viana"), "armazem");
assert.equal(mapCategory("", "Escritório no Maianga"), "escritorio");
assert.equal(mapCategory("T2", "Apartamento moderno na Ilha"), "apartamento");
assert.equal(mapCategory("T0", "Quarto mobilado no Rangel"), "quarto");
assert.equal(mapCategory("comercial", "Espaço multiusos"), "outros");

// §3.3 — paginação com total exacto
{
  const { total, imoveis } = queryProperties({ estado: "publicado", limit: 3, offset: 0 });
  assert.ok(imoveis.length <= 3, "página limitada a 3");
  assert.ok(total >= imoveis.length, "total >= itens da página");
}

// §3.1 — filtro por tipo de imóvel na query (paginação consistente)
{
  const { total, imoveis } = queryProperties({
    estado: "publicado",
    categoria: "moradia",
    limit: 2,
    offset: 0,
  });
  assert.ok(imoveis.every((p) => p.category === "moradia"), "todos da página são moradia");
  assert.ok(imoveis.length <= 2, "página limitada a 2");
  assert.ok(total >= imoveis.length, "total >= itens da página");
}

// §3.2 — casas de banho
{
  const { imoveis } = queryProperties({ estado: "publicado", wc: 2, limit: 50, offset: 0 });
  assert.ok(imoveis.every((p) => Number(p.wc) >= 2), "todos têm 2+ WC");
}

// §3.2 — área mínima e máxima
{
  const { imoveis } = queryProperties({ estado: "publicado", areaMin: 50, areaMax: 300, limit: 50, offset: 0 });
  assert.ok(
    imoveis.every((p) => Number(p.area) >= 50 && Number(p.area) <= 300),
    "área dentro do intervalo"
  );
}

// §3.3 — ordenação por relevância (destaques primeiro)
{
  const { imoveis } = queryProperties({ estado: "publicado", ordem: "relevancia", limit: 6, offset: 0 });
  const destaques = imoveis.filter((p) => p.destaque);
  if (destaques.length > 0 && destaques.length < imoveis.length) {
    assert.ok(
      imoveis.slice(0, destaques.length).every((p) => p.destaque),
      "destaques vêm primeiro na ordenação por relevância"
    );
  }
}

// §3.3 — ordenação por preço ascendente
{
  const { imoveis } = queryProperties({ estado: "publicado", ordem: "precoasc", limit: 6, offset: 0 });
  for (let i = 1; i < imoveis.length; i++) {
    assert.ok(
      Number(imoveis[i].preco) >= Number(imoveis[i - 1].preco),
      "preço ascendente"
    );
  }
}

// §3.2 — estacionamento (feature Garagem)
{
  const { imoveis } = queryProperties({ estado: "publicado", estacionamento: "true", limit: 50, offset: 0 });
  assert.ok(
    imoveis.every((p) => (p.features_list || []).some((f) => f.name === "Garagem")),
    "todos têm Garagem"
  );
}

// §3.2 — estado de conservação só devolve imóveis com valor definido
{
  const { imoveis } = queryProperties({ estado: "publicado", conservacao: "novo", limit: 50, offset: 0 });
  assert.ok(imoveis.every((p) => p.conservacao === "novo"), "conservacao = novo");
}

// §3.1 — hierarquia de localizações
{
  const provincias = listLocations({ nivel: "provincia" });
  assert.ok(provincias.length >= 4, "há províncias inventariadas");
  const arvore = getLocationTree();
  assert.ok(arvore.length >= 4, "árvore tem raízes por província");
  const luanda = arvore.find((n) => n.nome === "Luanda");
  assert.ok(luanda, "Luanda está na árvore");
  assert.ok((luanda.children || []).length > 0, "Luanda tem municípios");
  const nomes = localNamesForLocation(luanda.id);
  assert.ok(nomes.includes("Luanda"), "nomes incluem a própria localização");
  assert.ok(nomes.includes("Talatona"), "nomes incluem descendentes (urbanização)");

  // Filtro por localização hierárquica na query de imóveis
  const { total: totalLuanda, imoveis: imLuanda } = queryProperties({
    estado: "publicado",
    localNames: nomes,
    limit: 50,
    offset: 0,
  });
  assert.ok(totalLuanda > 0, "filtro por província devolve imóveis");
  assert.ok(
    imLuanda.every((p) => nomes.some((n) => String(p.local || "").toLowerCase().includes(n.toLowerCase()))),
    "todos os imóveis pertencem à localização escolhida"
  );
}

// Geocache (mapa §3.3)
{
  setGeocache("teste · cache", 8.8368, 13.2343);
  const cached = getGeocache("teste · cache");
  assert.ok(cached, "geocache devolve registo");
  assert.equal(cached.lat, 8.8368);
  assert.equal(cached.lng, 13.2343);
}

console.log("test-db: todas as verificações passaram");
