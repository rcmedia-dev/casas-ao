"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { locations, categories } from "../data.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";

const fmt = (n) => (n >= 1000000 ? `${n / 1000000} M Kz` : `${n / 1000} mil Kz`);

const TRANSACAO = [
  ["all", "Comprar e arrendar"],
  ["comprar", "Comprar"],
  ["arrendar", "Arrendar"],
];
const LOCAL_OPTS = [["none", "Todas as localizações"], ...locations.map((l) => [l.id, l.label])];
const CAT_OPTS = [["none", "Todos os tipos"], ...categories.map((c) => [c.slug, c.label.replace(/s$/, "")])];

const MAX_SETS = {
  comprar: [10000000, 25000000, 60000000, 120000000, 200000000],
  arrendar: [100000, 250000, 500000, 1000000],
  all: [100000, 250000, 500000, 1000000, 10000000, 25000000, 60000000, 120000000, 200000000],
};
const MIN_SETS = {
  comprar: [10000000, 50000000],
  arrendar: [50000, 100000, 200000],
  all: [50000, 100000, 200000, 10000000, 50000000],
};
const NONE = "none";
const EMPTY = { transacao: "all", localizacao: NONE, categoria: NONE, preco_min: NONE, preco_max: NONE };

function track(event, payload) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload });
}

export default function FilterBar() {
  const router = useRouter();
  const params = useSearchParams();

  const transacao = params.get("transacao") || "";
  const precoMax = params.get("preco_max") || "";
  const precoMin = params.get("preco_min") || "";
  const set = transacao === "comprar" || transacao === "arrendar" ? transacao : "all";
  const hasFilters = Array.from(params.keys()).length > 0;

  function change(key, value, extra = []) {
    const p = new URLSearchParams(Array.from(params.entries()));
    if (value && value !== EMPTY[key]) p.set(key, value);
    else p.delete(key);
    for (const k of extra) p.delete(k);
    track("filters_applied", { field: key, value: value === EMPTY[key] ? "" : value });
    router.push("/imoveis" + (p.toString() ? "?" + p.toString() : ""));
  }

  function clear() {
    track("filters_cleared", {});
    router.push("/imoveis");
  }

  return (
    <div className="fbar" role="search" aria-label="Filtrar imóveis">
      <div className="container fbar-in">
        <div className="fbar-field">
          <label htmlFor="ftrans">Transação</label>
          <Select value={transacao || "all"} onValueChange={(v) => change("transacao", v, ["preco_min", "preco_max"])}>
            <SelectTrigger id="ftrans" className="fbar-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRANSACAO.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="fbar-field">
          <label htmlFor="floc">Localização</label>
          <Select value={params.get("localizacao") || NONE} onValueChange={(v) => change("localizacao", v)}>
            <SelectTrigger id="floc" className="fbar-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LOCAL_OPTS.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="fbar-field">
          <label htmlFor="fcat">Categoria</label>
          <Select value={params.get("categoria") || NONE} onValueChange={(v) => change("categoria", v)}>
            <SelectTrigger id="fcat" className="fbar-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CAT_OPTS.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="fbar-field">
          <label htmlFor="fmin">Preço</label>
          <Select value={precoMin || NONE} onValueChange={(v) => change("preco_min", v === NONE ? NONE : v)}>
            <SelectTrigger id="fmin" className="fbar-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[["none", "Sem mínimo"], ...MIN_SETS[set].map((n) => [String(n), `A partir de ${fmt(n)}`])].map(([v, t]) => (
                <SelectItem key={v} value={v}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="fbar-field">
          <label htmlFor="fmax">Preço máximo</label>
          <Select value={precoMax || NONE} onValueChange={(v) => change("preco_max", v === NONE ? NONE : v)}>
            <SelectTrigger id="fmax" className="fbar-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[["none", "Qualquer valor"], ...MAX_SETS[set].map((n) => [String(n), `Até ${fmt(n)}`])].map(([v, t]) => (
                <SelectItem key={v} value={v}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {hasFilters && (
          <Button className="fbar-clear h-11" onClick={clear}>
            Limpar
          </Button>
        )}
      </div>
    </div>
  );
}
