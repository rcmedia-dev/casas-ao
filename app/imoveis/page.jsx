"use client";
import { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PropertyCard from "../../src/components/PropertyCard";
import ResultsMap from "../../src/components/ResultsMap";

const PER_PAGE = 6;
const TIPS = ["T0", "T1", "T2", "T3", "T4+"];
const QUARTOS = [
  ["", "Todos"],
  ["1", "1+"],
  ["2", "2+"],
  ["3", "3+"],
  ["4", "4+"],
];
const WCS = [
  ["", "Todos"],
  ["1", "1+"],
  ["2", "2+"],
  ["3", "3+"],
  ["4", "4+"],
];
const CATEGORIAS = [
  ["", "Todos os tipos"],
  ["moradia", "Moradias"],
  ["apartamento", "Apartamentos"],
  ["vivenda", "Vivendas"],
  ["terreno", "Terrenos"],
  ["loja", "Lojas"],
  ["escritorio", "Escritórios"],
  ["armazem", "Armazéns"],
  ["quarto", "Quartos"],
  ["outros", "Outros"],
];
const CONSERVACOES = [
  ["", "Qualquer"],
  ["novo", "Novo"],
  ["bom", "Bom estado"],
  ["para_reparar", "Para reparar"],
];
const MOBILIARIOS = [
  ["", "Qualquer"],
  ["mobilado", "Mobilado"],
  ["parcialmente", "Parcialmente mobilado"],
  ["nao_mobilado", "Não mobilado"],
];
const COMODIDADES_DISPONIVEIS = [
  "Ar condicionado",
  "Boa exposição solar",
  "Certificado energético A",
  "Cozinha equipada",
  "Elevador",
  "Garagem",
  "Varanda",
  "Vista desafogada",
];
const LOCAIS_POPULARES = ["Luanda", "Talatona", "Kilamba", "Benguela", "Lobito", "Cabinda"];
const PRECOS_MIN = ["500.000", "1.000.000", "5.000.000", "10.000.000", "50.000.000"];
const PRECOS = ["50.000.000", "100.000.000", "300.000.000", "1.000.000.000"];
const AREAS = ["50", "80", "120", "200"];

const ORDEM_LABELS = {
  "Mais recentes": "recentes",
  "Preço: menor para maior": "precoasc",
  "Preço: maior para menor": "precodesc",
  "Área: maior": "area",
  "Relevância": "relevancia",
};

const ORDEM_SLUGS = Object.fromEntries(
  Object.entries(ORDEM_LABELS).map(([label, slug]) => [slug, label])
);

const VIEWS = ["grelha", "lista", "mapa"];

const digits = (value) => String(value || "").replace(/[^0-9]/g, "");

const formatarKz = (valor) => {
  const n = Number(digits(valor));
  return n ? n.toLocaleString("de-DE") : "";
};

function lerFiltrosDaUrl(sp) {
  return {
    tipo: sp.get("tipo") || "todos",
    q: sp.get("q") || "",
    local: sp.get("local") || "",
    provincia: sp.get("provincia") || "",
    municipio: sp.get("municipio") || "",
    bairro: sp.get("bairro") || "",
    categoria: sp.get("categoria") || "",
    tipologia: sp.get("tipologia") || "",
    quartos: sp.get("quartos") || "",
    wc: sp.get("wc") || "",
    precoMin: formatarKz(sp.get("precoMin")),
    preco: formatarKz(sp.get("precoMax")),
    area: sp.get("areaMin") || "",
    conservacao: sp.get("conservacao") || "",
    mobiliario: sp.get("mobiliario") || "",
    estacionamento: sp.get("estacionamento") === "true",
    comodidades: (sp.get("comodidades") || "").split(",").filter(Boolean),
    sortBy: ORDEM_SLUGS[sp.get("ordem")] || "Mais recentes",
  };
}

function lerPaginaDaUrl(sp) {
  const limit = Math.max(1, Number(sp.get("limit")) || PER_PAGE);
  const offset = Math.max(0, Number(sp.get("offset")) || 0);
  return { limit, page: Math.floor(offset / limit) + 1 };
}

function construirUrl(filtros, page, limit, view) {
  const qs = new URLSearchParams(construirQuery(filtros, page, limit));
  qs.delete("limit");
  qs.delete("offset");
  if (qs.get("ordem") === "recentes") qs.delete("ordem");
  if (limit !== PER_PAGE) qs.set("limit", String(limit));
  const offset = (page - 1) * limit;
  if (offset > 0) qs.set("offset", String(offset));
  if (view && view !== "grelha") qs.set("view", view);
  const query = qs.toString();
  return query ? `/imoveis?${query}` : "/imoveis";
}

function construirQuery(filtros, page, limit) {
  const qs = new URLSearchParams();
  if (filtros.tipo && filtros.tipo !== "todos") qs.set("tipo", filtros.tipo);
  if (filtros.q) qs.set("q", filtros.q);
  if (filtros.local) qs.set("local", filtros.local);
  if (filtros.provincia) qs.set("provincia", filtros.provincia);
  if (filtros.municipio) qs.set("municipio", filtros.municipio);
  if (filtros.bairro) qs.set("bairro", filtros.bairro);
  if (filtros.categoria) qs.set("categoria", filtros.categoria);
  if (filtros.tipologia) qs.set("tipologia", filtros.tipologia);
  if (filtros.quartos) qs.set("quartos", filtros.quartos);
  if (filtros.wc) qs.set("wc", filtros.wc);
  const precoMin = Number(digits(filtros.precoMin)) || 0;
  const precoMax = Number(digits(filtros.preco)) || 0;
  if (precoMin) qs.set("precoMin", String(precoMin));
  if (precoMax) qs.set("precoMax", String(precoMax));
  if (filtros.area) qs.set("areaMin", digits(filtros.area));
  if (filtros.conservacao) qs.set("conservacao", filtros.conservacao);
  if (filtros.mobiliario) qs.set("mobiliario", filtros.mobiliario);
  if (filtros.estacionamento) qs.set("estacionamento", "true");
  if (filtros.comodidades && filtros.comodidades.length > 0) qs.set("comodidades", filtros.comodidades.join(","));
  qs.set("ordem", ORDEM_LABELS[filtros.sortBy] || "recentes");
  qs.set("limit", String(limit || PER_PAGE));
  qs.set("offset", String((page - 1) * (limit || PER_PAGE)));
  return qs.toString();
}

function ImoveisContent() {
  const searchParams = useSearchParams();
  const [filtros, setFiltros] = useState(() => lerFiltrosDaUrl(searchParams));
  const [page, setPage] = useState(() => lerPaginaDaUrl(searchParams).page);
  const [limit, setLimit] = useState(() => lerPaginaDaUrl(searchParams).limit);
  const [view, setView] = useState(() =>
    VIEWS.includes(searchParams.get("view")) ? searchParams.get("view") : "grelha"
  );
  const [arvoreLocs, setArvoreLocs] = useState([]);
  const [mapaImoveis, setMapaImoveis] = useState([]);
  const [mapaLoading, setMapaLoading] = useState(false);
  const [mapaErro, setMapaErro] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [maisFiltros, setMaisFiltros] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [imoveis, setImoveis] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const ultimaUrlRef = useRef(null);

  const queryKey = useMemo(
    () => construirQuery(filtros, page, limit),
    [filtros, page, limit]
  );

  const filtrosKey = useMemo(() => {
    const qs = new URLSearchParams(queryKey);
    qs.delete("limit");
    qs.delete("offset");
    return qs.toString();
  }, [queryKey]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      setErro(null);
      fetch(`/api/imoveis?${queryKey}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Erro ao carregar"))))
        .then((data) => {
          setImoveis(data.imoveis || []);
          setTotal(data.total || 0);
          setLoading(false);
        })
        .catch((e) => {
          if (e.name === "AbortError") return;
          setErro(e.message || "Erro ao carregar imóveis");
          setLoading(false);
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [queryKey, retryCount]);

  // Mantém a URL sincronizada com os filtros para partilhar e voltar atrás
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = construirUrl(filtros, page, limit, view);
      const destino = new URL(url, window.location.origin);
      const atual = window.location.pathname + window.location.search;
      if (atual === destino.pathname + destino.search) return;
      window.history.replaceState(null, "", url);
      ultimaUrlRef.current = window.location.search.replace(/^\?/, "");
    }, 300);
    return () => clearTimeout(timer);
  }, [queryKey, view]);

  // Navegação externa (sugestões, voltar/avançar) atualiza os filtros
  useEffect(() => {
    const atual = searchParams.toString();
    if (atual === ultimaUrlRef.current) return;
    ultimaUrlRef.current = atual;
    setFiltros(lerFiltrosDaUrl(searchParams));
    const paginacao = lerPaginaDaUrl(searchParams);
    setPage(paginacao.page);
    setLimit(paginacao.limit);
    if (VIEWS.includes(searchParams.get("view"))) setView(searchParams.get("view"));
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/locations")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.localizacoes) setArvoreLocs(data.localizacoes);
      })
      .catch(() => {});
  }, []);

  // Mapa de resultados (espec. §3.3): todos os resultados filtrados com coordenadas
  useEffect(() => {
    if (view !== "mapa") return;
    const controller = new AbortController();
    setMapaLoading(true);
    setMapaErro(null);
    const qsFiltros = new URLSearchParams(filtrosKey);
    fetch(`/api/imoveis/mapa?${qsFiltros.toString()}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Erro ao carregar o mapa"))))
      .then((data) => {
        setMapaImoveis(data.imoveis || []);
        setMapaLoading(false);
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setMapaErro(e.message || "Erro ao carregar o mapa");
        setMapaLoading(false);
      });
    return () => controller.abort();
  }, [view, filtrosKey]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 500);
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const setFiltro = (campo, valor) => {
    setFiltros((f) => ({ ...f, [campo]: valor }));
    setPage(1);
    setLimit(PER_PAGE);
  };

  const mudarLocal = (campo, valor) => {
    setFiltros((f) => {
      const novo = { ...f, [campo]: valor };
      if (campo === "provincia") {
        novo.municipio = "";
        novo.bairro = "";
      }
      if (campo === "municipio") {
        novo.bairro = "";
      }
      return novo;
    });
    setPage(1);
    setLimit(PER_PAGE);
  };

  const totalPaginas = Math.ceil(total / PER_PAGE);
  const pagina = Math.min(page, Math.max(1, totalPaginas));

  const verMaisDisponivel = limit < total;
  const verMais = () => {
    setLimit((l) => l + PER_PAGE);
    setPage(1);
  };

  const nomesLocal = useMemo(() => {
    const mapa = new Map();
    const walk = (nodes) => {
      for (const n of nodes) {
        mapa.set(String(n.id), n);
        walk(n.children || []);
      }
    };
    walk(arvoreLocs);
    return mapa;
  }, [arvoreLocs]);

  const provincias = arvoreLocs;
  const municipios = filtros.provincia ? (nomesLocal.get(String(filtros.provincia))?.children || []) : [];
  const bairros = filtros.municipio ? (nomesLocal.get(String(filtros.municipio))?.children || []) : [];

  const chips = [];
  if (filtros.q) chips.push({ label: `"${filtros.q}"`, clear: () => setFiltro("q", "") });
  if (filtros.local) chips.push({ label: filtros.local, clear: () => setFiltro("local", "") });
  if (filtros.provincia) chips.push({ label: nomesLocal.get(String(filtros.provincia))?.nome || filtros.provincia, clear: () => setFiltro("provincia", "") });
  if (filtros.municipio) chips.push({ label: nomesLocal.get(String(filtros.municipio))?.nome || filtros.municipio, clear: () => setFiltro("municipio", "") });
  if (filtros.bairro) chips.push({ label: nomesLocal.get(String(filtros.bairro))?.nome || filtros.bairro, clear: () => setFiltro("bairro", "") });
  if (filtros.categoria) chips.push({ label: CATEGORIAS.find(([v]) => v === filtros.categoria)?.[1] || filtros.categoria, clear: () => setFiltro("categoria", "") });
  if (filtros.precoMin) chips.push({ label: `Desde Kz ${filtros.precoMin}`, clear: () => setFiltro("precoMin", "") });
  if (filtros.preco) chips.push({ label: `Preço até Kz ${filtros.preco}`, clear: () => setFiltro("preco", "") });
  if (filtros.area) chips.push({ label: `${filtros.area}+ m²`, clear: () => setFiltro("area", "") });
  if (filtros.quartos) chips.push({ label: `${filtros.quartos}+ quartos`, clear: () => setFiltro("quartos", "") });
  if (filtros.wc) chips.push({ label: `${filtros.wc}+ WC`, clear: () => setFiltro("wc", "") });
  if (filtros.tipologia) chips.push({ label: filtros.tipologia, clear: () => setFiltro("tipologia", "") });
  if (filtros.conservacao) chips.push({ label: CONSERVACOES.find(([v]) => v === filtros.conservacao)?.[1], clear: () => setFiltro("conservacao", "") });
  if (filtros.mobiliario) chips.push({ label: MOBILIARIOS.find(([v]) => v === filtros.mobiliario)?.[1], clear: () => setFiltro("mobiliario", "") });
  if (filtros.estacionamento) chips.push({ label: "Estacionamento", clear: () => setFiltro("estacionamento", false) });
  for (const c of filtros.comodidades) chips.push({ label: c, clear: () => setFiltro("comodidades", filtros.comodidades.filter((x) => x !== c)) });

  const activeCount = chips.length;

  const limparFiltros = () => {
    setFiltros((f) => ({
      ...f,
      tipo: "todos",
      q: "",
      local: "",
      provincia: "",
      municipio: "",
      bairro: "",
      categoria: "",
      tipologia: "",
      quartos: "",
      wc: "",
      precoMin: "",
      preco: "",
      area: "",
      conservacao: "",
      mobiliario: "",
      estacionamento: false,
      comodidades: [],
      sortBy: "Mais recentes",
    }));
    setPage(1);
    setLimit(PER_PAGE);
  };

  // Sugestões de pesquisas relacionadas (espec. §3.3)
  const sugestoes = useMemo(() => {
    const base = new URLSearchParams();
    if (filtros.tipo !== "todos") base.set("tipo", filtros.tipo);
    const localBase = filtros.local.split("·")[0].trim() || "";
    const out = [];
    for (const [slug, label] of CATEGORIAS.slice(1)) {
      if (slug === filtros.categoria) continue;
      const sp = new URLSearchParams(base);
      sp.set("categoria", slug);
      if (localBase) sp.set("local", localBase);
      out.push({ label: `${label}${localBase ? ` em ${localBase}` : ""}`, href: `/imoveis?${sp.toString()}` });
    }
    if (filtros.categoria) {
      const semLocal = new URLSearchParams(base);
      semLocal.set("categoria", filtros.categoria);
      for (const l of LOCAIS_POPULARES.slice(0, 3)) {
        if (localBase && l.toLowerCase() === localBase.toLowerCase()) continue;
        const sp = new URLSearchParams(semLocal);
        sp.set("local", l);
        out.push({ label: `${CATEGORIAS.find(([v]) => v === filtros.categoria)?.[1] || "Imóveis"} em ${l}`, href: `/imoveis?${sp.toString()}` });
      }
    }
    return out.slice(0, 6);
  }, [filtros]);

  const tipoBtn = (value, label) => {
    const active = filtros.tipo === value;
    return (
      <button
        type="button"
        onClick={() => setFiltro("tipo", value)}
        className={`px-3 py-1.5 rounded-md font-semibold text-[13px] transition ${
          active ? "bg-primary text-white shadow-card" : "text-muted hover:text-primary"
        }`}
      >
        {label}
      </button>
    );
  };

  const tipoBtnMobile = (value, label) => {
    const active = filtros.tipo === value;
    return (
      <button
        type="button"
        onClick={() => setFiltro("tipo", value)}
        className={`px-2.5 py-1.5 rounded-md font-semibold text-[12px] whitespace-nowrap ${
          active ? "bg-primary text-white" : "text-muted"
        }`}
      >
        {label}
      </button>
    );
  };

  const selectCls = "text-sm bg-transparent outline-none pr-0.5 py-2 cursor-pointer";

  const filtrosAvancados = (compact) => (
    <>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-globe-hemisphere-west text-primary text-lg"></i>
        <select
          value={filtros.provincia}
          onChange={(e) => mudarLocal("provincia", e.target.value)}
          className={selectCls}
        >
          <option value="">Província</option>
          {provincias.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-map-pin-area text-primary text-lg"></i>
        <select
          value={filtros.municipio}
          onChange={(e) => mudarLocal("municipio", e.target.value)}
          className={selectCls}
          disabled={!filtros.provincia}
        >
          <option value="">{filtros.provincia ? "Município" : "Município (escolha a província)"}</option>
          {municipios.map((m) => (
            <option key={m.id} value={m.id}>{m.nome}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-map-pin-simple text-primary text-lg"></i>
        <select
          value={filtros.bairro}
          onChange={(e) => mudarLocal("bairro", e.target.value)}
          className={selectCls}
          disabled={!filtros.municipio}
        >
          <option value="">{filtros.municipio ? "Bairro / urbanização" : "Bairro (escolha o município)"}</option>
          {bairros.map((b) => (
            <option key={b.id} value={b.id}>{b.nome}</option>
          ))}
        </select>
      </div>
      <div className={`flex items-center gap-1 border border-line rounded-md px-2 ${compact ? "" : ""}`}>
        <i className="ph ph-buildings text-primary text-lg"></i>
        <select
          value={filtros.categoria}
          onChange={(e) => setFiltro("categoria", e.target.value)}
          className={selectCls}
        >
          {CATEGORIAS.map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-currency-dollar text-primary text-lg"></i>
        <select
          value={filtros.precoMin}
          onChange={(e) => setFiltro("precoMin", e.target.value)}
          className={selectCls}
        >
          <option value="">Preço mín.</option>
          {PRECOS_MIN.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-bathtub text-primary text-lg"></i>
        <select
          value={filtros.wc}
          onChange={(e) => setFiltro("wc", e.target.value)}
          className={selectCls}
        >
          {WCS.map(([v, label]) => (
            <option key={v} value={v}>{label === "Todos" ? "Casas de banho" : label}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-hammer text-primary text-lg"></i>
        <select
          value={filtros.conservacao}
          onChange={(e) => setFiltro("conservacao", e.target.value)}
          className={selectCls}
        >
          <option value="">Conservação</option>
          {CONSERVACOES.slice(1).map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-1 border border-line rounded-md px-2">
        <i className="ph ph-armchair text-primary text-lg"></i>
        <select
          value={filtros.mobiliario}
          onChange={(e) => setFiltro("mobiliario", e.target.value)}
          className={selectCls}
        >
          <option value="">Mobiliário</option>
          {MOBILIARIOS.slice(1).map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer px-2">
        <input
          type="checkbox"
          checked={filtros.estacionamento}
          onChange={(e) => setFiltro("estacionamento", e.target.checked)}
          className="accent-primary size-4"
        />
        Estacionamento
      </label>
      <div className="col-span-full">
        <div className="text-xs font-bold text-muted uppercase tracking-wide mb-1.5">Comodidades</div>
        <div className="flex flex-wrap gap-1.5">
          {COMODIDADES_DISPONIVEIS.map((c) => {
            const active = filtros.comodidades.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() =>
                  setFiltro(
                    "comodidades",
                    active ? filtros.comodidades.filter((x) => x !== c) : [...filtros.comodidades, c]
                  )
                }
                className={`px-2.5 py-1.5 rounded-md border text-[13px] font-semibold transition ${
                  active ? "bg-primary text-white border-primary" : "border-line text-muted hover:border-primary hover:text-primary"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* HERO */}
      <section
        className="text-white"
        style={{
          background: `linear-gradient(120deg, rgba(7,149,214,.92), rgba(6,120,175,.92)), url('https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1600') center/cover`,
        }}
      >
        <div className="max-w-page mx-auto px-6 py-12">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Encontre o seu imóvel em Angola</h1>
          <p className="text-[15px] opacity-90 mt-2">
            <span className="font-bold">{loading ? "…" : total}</span> imóveis encontrados para a sua pesquisa
          </p>
        </div>
      </section>

      {/* FILTROS */}
      <section className="sticky top-0 z-40 bg-white border-b border-line shadow-sm">
        <div className="max-w-page mx-auto px-4 py-2">
          {/* Desktop */}
          <div className="hidden lg:block">
            <div className="flex items-center gap-1.5">
              <div className="inline-flex gap-1 p-1 bg-body rounded-md flex-shrink-0">
                {tipoBtn("todos", "Todos")}
                {tipoBtn("comprar", "Comprar")}
                {tipoBtn("arrendar", "Arrendar")}
              </div>
              <span className="hidden xl:block w-px h-7 bg-line"></span>
              <div className="flex items-center gap-2 border border-line rounded-md px-3 min-w-[150px]">
                <i className="ph ph-magnifying-glass text-primary text-lg"></i>
                <input
                  type="text"
                  value={filtros.q}
                  onChange={(e) => setFiltro("q", e.target.value)}
                  placeholder="Palavra-chave..."
                  className="w-full py-2.5 text-sm outline-none"
                />
              </div>
              <div className="flex items-center gap-2 flex-1 min-w-[180px] border border-line rounded-md px-3">
                <i className="ph ph-map-pin text-primary text-lg"></i>
                <input
                  type="text"
                  value={filtros.local}
                  onChange={(e) => setFiltro("local", e.target.value)}
                  placeholder="Cidade, bairro ou rua..."
                  className="w-full py-2.5 text-sm outline-none"
                />
              </div>
              <div className="flex items-center gap-1 border border-line rounded-md px-2">
                <i className="ph ph-ruler text-primary text-lg"></i>
                <select
                  value={filtros.area}
                  onChange={(e) => setFiltro("area", e.target.value)}
                  className={selectCls}
                >
                  <option value="">Área</option>
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1 border border-line rounded-md px-2">
                <i className="ph ph-bed text-primary text-lg"></i>
                <select
                  value={filtros.quartos}
                  onChange={(e) => setFiltro("quartos", e.target.value)}
                  className={selectCls}
                >
                  <option value="">Todos</option>
                  {QUARTOS.slice(1).map(([q, label]) => (
                    <option key={q} value={q}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-1 border border-line rounded-md px-2">
                <i className="ph ph-house-line text-primary text-lg"></i>
                <select
                  value={filtros.tipologia}
                  onChange={(e) => setFiltro("tipologia", e.target.value)}
                  className={selectCls}
                >
                  <option value="">Tipologia</option>
                  {TIPS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setMaisFiltros((m) => !m)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-bold border transition ${
                  maisFiltros || activeCount > 5 ? "border-primary text-primary" : "border-line text-muted hover:text-primary"
                }`}
              >
                <i className={`ph ${maisFiltros ? "ph-x" : "ph-funnel"}`}></i> Mais filtros
                {activeCount > 5 && <span className="size-5 rounded-full bg-primary text-white text-[11px] font-bold grid place-items-center">{activeCount - 5}</span>}
              </button>
              <button
                type="button"
                onClick={limparFiltros}
                className="flex-shrink-0 text-[13px] font-semibold text-orange ml-auto pl-1"
              >
                <i className="ph ph-broom mr-1"></i>Limpar
              </button>
              <button
                type="button"
                onClick={() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" })}
                className="px-4 py-2 rounded-md text-sm font-bold text-white bg-primary flex-shrink-0"
              >
                <i className="ph ph-magnifying-glass mr-1"></i> Pesquisar
              </button>
            </div>
            {maisFiltros && (
              <div className="grid grid-cols-3 xl:grid-cols-6 gap-2 items-center py-3 mt-1 border-t border-line">
                {filtrosAvancados(false)}
              </div>
            )}
          </div>

          {/* Mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="inline-flex gap-1 p-1 bg-body rounded-md flex-shrink-0 overflow-x-auto">
              {tipoBtnMobile("todos", "Todos")}
              {tipoBtnMobile("comprar", "Comprar")}
              {tipoBtnMobile("arrendar", "Arrendar")}
            </div>
            <div className="flex items-center gap-1.5 flex-1 min-w-[110px] border border-line rounded-md px-3">
              <i className="ph ph-map-pin text-primary"></i>
              <input
                type="text"
                value={filtros.local}
                onChange={(e) => setFiltro("local", e.target.value)}
                placeholder="Cidade, bairro..."
                className="w-full py-2.5 text-sm outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setDrawer((d) => !d)}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-line text-sm font-bold"
            >
              <i className={`ph ${drawer ? "ph-x" : "ph-funnel"}`}></i>
              Filtros{" "}
              {activeCount > 0 && (
                <span className="size-5 rounded-full bg-primary text-white text-[11px] font-bold grid place-items-center">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
          {drawer && (
            <div className="lg:hidden">
              <div className="grid grid-cols-2 gap-2 py-3">
                <div className="col-span-2 flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-magnifying-glass text-primary"></i>
                  <input
                    type="text"
                    value={filtros.q}
                    onChange={(e) => setFiltro("q", e.target.value)}
                    placeholder="Palavra-chave..."
                    className="w-full py-2.5 text-sm outline-none"
                  />
                </div>
                <div className="col-span-2 flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-buildings text-primary"></i>
                  <select
                    value={filtros.categoria}
                    onChange={(e) => setFiltro("categoria", e.target.value)}
                    className="text-sm bg-transparent outline-none py-2 flex-1 cursor-pointer"
                  >
                    {CATEGORIAS.map(([v, label]) => (
                      <option key={v} value={v}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-currency-dollar text-primary"></i>
                  <select
                    value={filtros.preco}
                    onChange={(e) => setFiltro("preco", e.target.value)}
                    className="text-sm bg-transparent outline-none py-2 flex-1 cursor-pointer"
                  >
                    <option value="">Preço</option>
                    {PRECOS.map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-ruler text-primary"></i>
                  <select
                    value={filtros.area}
                    onChange={(e) => setFiltro("area", e.target.value)}
                    className="text-sm bg-transparent outline-none py-2 flex-1 cursor-pointer"
                  >
                    <option value="">Área</option>
                    {AREAS.map((a) => (
                      <option key={a} value={a}>{a} m²</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-bed text-primary"></i>
                  <select
                    value={filtros.quartos}
                    onChange={(e) => setFiltro("quartos", e.target.value)}
                    className="text-sm bg-transparent outline-none py-2 flex-1 cursor-pointer"
                  >
                    <option value="">Todos</option>
                    {QUARTOS.slice(1).map(([q, label]) => (
                      <option key={q} value={q}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1 border border-line rounded-md px-2">
                  <i className="ph ph-house-line text-primary"></i>
                  <select
                    value={filtros.tipologia}
                    onChange={(e) => setFiltro("tipologia", e.target.value)}
                    className="text-sm bg-transparent outline-none py-2 flex-1 cursor-pointer"
                  >
                    <option value="">Tipologia</option>
                    {TIPS.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 grid grid-cols-2 gap-2">
                  {filtrosAvancados(true)}
                </div>
              </div>
              <div className="flex gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => setDrawer(false)}
                  className="btn btn-primary flex-1 !py-2.5 text-sm"
                >
                  <i className="ph ph-magnifying-glass"></i> Ver resultados
                </button>
                <button type="button" onClick={limparFiltros} className="btn btn-ghost !py-2.5 text-sm">
                  <i className="ph ph-broom"></i> Limpar
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* RESULTADOS */}
      <div className="max-w-page mx-auto px-6 py-10 pb-20">
        <div id="results">
          {chips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="text-xs font-bold text-muted uppercase tracking-wide">Filtros ativos</span>
              {chips.map((c, i) => (
                <button
                  key={`${c.label}-${i}`}
                  type="button"
                  onClick={c.clear}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-body text-sm font-semibold text-ink hover:bg-primary hover:text-white transition"
                >
                  {c.label} <i className="ph ph-x text-xs"></i>
                </button>
              ))}
              <button type="button" onClick={limparFiltros} className="text-[13px] font-bold text-orange ml-1 hover:underline">
                Limpar tudo
              </button>
            </div>
          )}
          <div className="flex justify-between items-end mb-6 flex-wrap gap-3">
            <strong className="text-[15px]">
              <span className="text-primary">{loading ? "…" : total}</span> imóveis encontrados
            </strong>
            <div className="flex items-center gap-2">
              <div className="inline-flex border border-line rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setView("grelha")}
                  title="Ver em grelha"
                  className={`px-3 py-2 text-lg ${view === "grelha" ? "bg-primary text-white" : "bg-white text-muted hover:text-primary"}`}
                >
                  <i className="ph ph-squares-four"></i>
                </button>
                <button
                  type="button"
                  onClick={() => setView("lista")}
                  title="Ver em lista"
                  className={`px-3 py-2 text-lg ${view === "lista" ? "bg-primary text-white" : "bg-white text-muted hover:text-primary"}`}
                >
                  <i className="ph ph-list-bullets"></i>
                </button>
                <button
                  type="button"
                  onClick={() => setView("mapa")}
                  title="Ver no mapa"
                  className={`px-3 py-2 text-lg ${view === "mapa" ? "bg-primary text-white" : "bg-white text-muted hover:text-primary"}`}
                >
                  <i className="ph ph-map-trifold"></i>
                </button>
              </div>
              <select
                name="sortBy"
                value={filtros.sortBy}
                onChange={(e) => setFiltro("sortBy", e.target.value)}
                className="px-3.5 py-2 border border-line rounded-md font-sans text-sm bg-white outline-none"
              >
                {Object.keys(ORDEM_LABELS).map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {view === "mapa" ? (
            mapaLoading ? (
              <div className="text-center py-20 text-muted">
                <i className="ph ph-circle-notch ph-spin text-3xl text-primary block mx-auto mb-3"></i>
                A localizar imóveis no mapa...
              </div>
            ) : mapaErro ? (
              <div className="text-center py-20 px-6 bg-white border border-dashed border-line rounded-md">
                <h3 className="text-lg text-ink mb-1.5">Ocorreu um erro</h3>
                <p className="text-muted mb-4">{mapaErro}</p>
                <button type="button" onClick={() => setView("grelha")} className="btn btn-primary !py-2.5 text-sm">
                  Voltar à grelha
                </button>
              </div>
            ) : (
              <ResultsMap imoveis={mapaImoveis} />
            )
          ) : erro ? (
            <div className="text-center py-20 px-6 bg-white border border-dashed border-line rounded-md">
              <h3 className="text-lg text-ink mb-1.5">Ocorreu um erro</h3>
              <p className="text-muted mb-4">{erro}</p>
              <button type="button" onClick={() => setRetryCount((n) => n + 1)} className="btn btn-primary !py-2.5 text-sm">
                Tentar novamente
              </button>
            </div>
          ) : loading && imoveis.length === 0 ? (
            <div className="text-center py-20 text-muted">
              <i className="ph ph-circle-notch ph-spin text-3xl text-primary block mx-auto mb-3"></i>
              A carregar imóveis...
            </div>
          ) : imoveis.length > 0 ? (
            <div
              aria-busy={loading}
              className={`transition-opacity ${loading ? "opacity-60 pointer-events-none" : ""}`}
            >
              {loading && (
                <div className="flex items-center gap-2 text-sm text-muted mb-3" role="status" aria-live="polite">
                  <i className="ph ph-circle-notch ph-spin"></i> A atualizar resultados...
                </div>
              )}
              {view === "grelha" ? (
                <div className={`grid ${total === 1 ? "sm:grid-cols-1" : "sm:grid-cols-2"} gap-5`}>
                  {imoveis.map((p) => (
                    <PropertyCard key={p.id || p.numeric_id} p={p} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {imoveis.map((p) => (
                    <PropertyCard key={p.id || p.numeric_id} p={p} variant="lista" />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20 px-6 bg-white border border-dashed border-line rounded-md text-muted">
              <h3 className="text-lg text-ink mb-1.5">Sem resultados</h3>
              <p className="mb-4">Tente ajustar os filtros ou limpar a pesquisa.</p>
              <button type="button" onClick={limparFiltros} className="btn btn-primary !py-2.5 text-sm">
                <i className="ph ph-broom"></i> Limpar filtros
              </button>
            </div>
          )}

          {!loading && !erro && view !== "mapa" && verMaisDisponivel && imoveis.length > 0 && (
            <div className="text-center mt-8">
              <button
                type="button"
                onClick={verMais}
                className="px-6 py-3 rounded-md border border-primary text-primary bg-white font-bold text-sm hover:bg-primary hover:text-white transition"
              >
                <i className="ph ph-caret-down mr-1"></i> Ver mais imóveis ({total - limit} restantes)
              </button>
            </div>
          )}

          {sugestoes.length > 0 && !loading && !erro && (
            <div className="mt-10">
              <div className="text-xs font-bold text-muted uppercase tracking-wide mb-2">Pesquisas relacionadas</div>
              <div className="flex flex-wrap gap-2">
                {sugestoes.map((s) => (
                  <Link
                    key={s.label}
                    href={s.href}
                    className="px-3 py-1.5 rounded-md border border-line bg-white text-sm font-semibold text-ink hover:border-primary hover:text-primary transition"
                  >
                    <i className="ph ph-magnifying-glass mr-1 text-muted"></i>
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {!loading && totalPaginas > 1 && (
            <div className="flex justify-center gap-1.5 mt-10">
              {pagina > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setLimit(PER_PAGE);
                    setPage(pagina - 1);
                  }}
                  className="min-w-[40px] h-10 px-3 rounded-md border border-line bg-white font-semibold text-sm hover:border-primary hover:text-primary transition"
                >
                  <i className="ph ph-caret-left"></i>
                </button>
              )}
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setLimit(PER_PAGE);
                    setPage(n);
                  }}
                  className={`min-w-[40px] h-10 px-3 rounded-md border font-semibold text-sm transition ${
                    n === pagina
                      ? "bg-primary text-white border-primary"
                      : "border-line bg-white hover:border-primary hover:text-primary"
                  }`}
                >
                  {n}
                </button>
              ))}
              {pagina < totalPaginas && (
                <button
                  type="button"
                  onClick={() => {
                    setLimit(PER_PAGE);
                    setPage(pagina + 1);
                  }}
                  className="min-w-[40px] h-10 px-3 rounded-md border border-line bg-white font-semibold text-sm hover:border-primary hover:text-primary transition"
                >
                  <i className="ph ph-caret-right"></i>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {scrolled && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-md bg-orange text-white text-xl grid place-items-center"
          title="Voltar ao topo"
        >
          <i className="ph ph-arrow-up"></i>
        </button>
      )}
    </>
  );
}

export default function ImoveisPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center">A carregar imóveis...</div>}>
      <ImoveisContent />
    </Suspense>
  );
}
