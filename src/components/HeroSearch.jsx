"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { locations } from "../data.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem, ChevronDownIcon } from "./ui/command";
import { cn } from "../lib/utils";

const PRICE_SALE = [
  ["none", "Qualquer valor"],
  ["20000000", "Até 20 M Kz"],
  ["80000000", "Até 80 M Kz"],
  ["150000000", "Até 150 M Kz"],
];
const PRICE_RENT = [
  ["none", "Qualquer valor"],
  ["100000", "Até 100 mil Kz"],
  ["250000", "Até 250 mil Kz"],
  ["500000", "Até 500 mil Kz"],
  ["1000000", "Até 1 M Kz"],
];
const CATEGORY_OPTIONS = [
  ["none", "Qualquer tipo"],
  ["apartamento", "Apartamento"],
  ["moradia", "Moradia"],
  ["terreno", "Terreno"],
  ["quarto", "Quarto"],
  ["escritorio", "Escritório"],
];

const norm = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function track(event, payload) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...payload });
}

export default function HeroSearch() {
  const router = useRouter();
  const [mode, setMode] = useState("sale");
  const [query, setQuery] = useState("");
  const [locId, setLocId] = useState("");
  const [open, setOpen] = useState(false);
  const [categoria, setCategoria] = useState("");
  const [precoMax, setPrecoMax] = useState("");

  const priceOptions = mode === "sale" ? PRICE_SALE : PRICE_RENT;

  const items = useMemo(() => {
    const q = norm(query);
    return locations
      .filter((l) => norm(l.label).indexOf(q) >= 0 || l.aliases.some((a) => norm(a).indexOf(q) >= 0))
      .slice(0, 6);
  }, [query]);

  function pick(l) {
    setQuery(l.label);
    setLocId(l.id);
    setOpen(false);
  }

  function onSubmit(e) {
    e.preventDefault();
    const p = new URLSearchParams();
    p.set("transacao", mode === "sale" ? "comprar" : "arrendar");
    if (locId && query) p.set("localizacao", locId);
    if (categoria && categoria !== "none") p.set("categoria", categoria);
    if (precoMax && precoMax !== "none") p.set("preco_max", precoMax);
    track("search_submitted", { transaction_type: mode });
    router.push("/imoveis" + (p.toString() ? "?" + p.toString() : ""));
  }

  return (
    <form className="search-box" role="search" onSubmit={onSubmit}>
      <div className="search-tabs" role="tablist" aria-label="Tipo de transação">
        <button type="button" className="search-tab" role="tab" aria-selected={mode === "sale"} onClick={() => { setMode("sale"); setPrecoMax(""); }}>
          Comprar
        </button>
        <button type="button" className="search-tab" role="tab" aria-selected={mode === "rent"} onClick={() => { setMode("rent"); setPrecoMax(""); }}>
          Arrendar
        </button>
      </div>
      <div className="search-fields">
        <div className="field" style={{ position: "relative", display: "block" }}>
          <label htmlFor="onde">Onde?</label>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                id="onde"
                role="combobox"
                aria-expanded={open}
                variant="ghost"
                className={cn(
                  "h-11 w-full justify-start rounded-none border-0 bg-transparent p-0 text-left text-sm text-foreground shadow-none hover:bg-transparent focus-visible:ring-0 data-[state=open]:bg-transparent",
                  !query && "text-muted-foreground font-light"
                )}
              >
                <span className="truncate">{query || "Luanda, Benguela, Huíla…"}</span>
                <ChevronDownIcon className="ml-auto size-4 opacity-60" aria-hidden="true" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="p-0" sideOffset={8}>
              <Command shouldFilter={false}>
                <CommandInput placeholder="Luanda, Benguela, Huíla…" value={query} onValueChange={(v) => { setQuery(v); setLocId(""); }} />
                <CommandList aria-label="Localizações">
                  <CommandEmpty>Sem sugestões — escreve outro termo</CommandEmpty>
                  {items.map((l) => (
                    <CommandItem key={l.id} value={l.id} onSelect={() => pick(l)}>
                      {l.label} <small className="text-muted-foreground">· {l.n} anúncios</small>
                    </CommandItem>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        <div className="field">
          <div className="w-full">
            <label htmlFor="fTipo">Tipo</label>
            <Select value={categoria || "none"} onValueChange={setCategoria}>
              <SelectTrigger id="fTipo" className="h-11 w-full justify-start rounded-none border-0 bg-transparent p-0 shadow-none gap-0 text-sm hover:border-0 hover:bg-transparent text-foreground [&>svg]:opacity-60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="field">
          <div className="w-full">
            <label htmlFor="fPreco">Faixa de preço</label>
            <Select value={precoMax || "none"} onValueChange={setPrecoMax}>
              <SelectTrigger id="fPreco" className="h-11 w-full justify-start rounded-none border-0 bg-transparent p-0 shadow-none gap-0 text-sm hover:border-0 hover:bg-transparent text-foreground [&>svg]:opacity-60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {priceOptions.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button type="submit" className="search-btn h-12">
          Pesquisar
        </Button>
      </div>
    </form>
  );
}
