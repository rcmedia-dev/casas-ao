/* Pesquisas guardadas do comprador (via localStorage — substituir por backend real depois) */
import { listings, locations, categories } from "./data.js";

export const PESQUISAS_KEY = "casas-pesquisas";

export function idPesquisa() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return "psq_" + crypto.randomUUID().slice(0, 8);
  }
  return "psq_" + Math.random().toString(36).slice(2, 10);
}

export function readPesquisas() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PESQUISAS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((p) => ({ alerta: true, ...p }));
  } catch {
    return [];
  }
}

/* Liga/desliga o alerta automático de uma pesquisa guardada */
export function definirAlertaPesquisa(id, ativo) {
  if (typeof window === "undefined") return;
  try {
    const todas = JSON.parse(window.localStorage.getItem(PESQUISAS_KEY) || "[]");
    for (const p of todas) if (p.id === id) p.alerta = Boolean(ativo);
    window.localStorage.setItem(PESQUISAS_KEY, JSON.stringify(todas));
  } catch {
    /* segue */
  }
}

/* Params pode ser URLSearchParams ou objeto simples {transacao, localizacao, categoria, preco_min, preco_max} */
export function guardarPesquisa(params, label) {
  if (typeof window === "undefined") return null;
  const consulta = params instanceof URLSearchParams ? params.toString() : new URLSearchParams(params).toString();
  const limpa = consulta.replace(/&?_=|query=[^&]*/g, "").replace(/^&+/, "");
  if (!limpa && readPesquisas().some((p) => !p.params)) return null;
  const dados = typeof params === "object" && !(params instanceof URLSearchParams)
    ? { ...params }
    : Object.fromEntries(new URLSearchParams(consulta));
  const nova = {
    id: idPesquisa(),
    label: label || descricaoDaPesquisa(dados),
    params: limpa,
    dados,
    criadoEm: Date.now(),
  };
  const todas = readPesquisas();
  if (todas.some((p) => p.params === nova.params)) return null;
  todas.push(nova);
  window.localStorage.setItem(PESQUISAS_KEY, JSON.stringify(todas));
  return nova;
}

export function removerPesquisa(id) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PESQUISAS_KEY, JSON.stringify(readPesquisas().filter((p) => p.id !== id)));
}

export function descricaoDaPesquisa(dados) {
  const partes = [];
  const loc = locations.find((l) => l.id === dados.localizacao);
  if (loc) partes.push(loc.label);
  const cat = categories.find((c) => c.slug === dados.categoria);
  if (cat) partes.push(cat.label.replace(/s$/, ""));
  if (dados.transacao === "comprar") partes.push("compra");
  if (dados.transacao === "arrendar") partes.push("arrendamento");
  const min = +(dados.preco_min || "") || null;
  const max = +(dados.preco_max || "") || null;
  if (min) partes.push("desde " + new Intl.NumberFormat("pt-AO", { notation: "compact" }).format(min) + " Kz");
  if (max) partes.push("até " + new Intl.NumberFormat("pt-AO", { notation: "compact" }).format(max) + " Kz");
  return partes.length ? partes.join(" · ") : "Todos os imóveis";
}

/* Mesma lógica de filtro do ResultsSection — conta os resultados atuais de uma pesquisa */
export function contarResultados(dados) {
  let out = listings.slice();
  if (dados.transacao === "comprar") out = out.filter((l) => l.price.period === "total");
  if (dados.transacao === "arrendar") out = out.filter((l) => l.price.period === "month");
  if (dados.localizacao) out = out.filter((l) => l.location.id === dados.localizacao);
  if (dados.categoria) out = out.filter((l) => l.category === dados.categoria);
  const min = +(dados.preco_min || "") || null;
  const max = +(dados.preco_max || "") || null;
  if (min) out = out.filter((l) => l.price.amount >= min);
  if (max) out = out.filter((l) => l.price.amount <= max);
  return out.length;
}
