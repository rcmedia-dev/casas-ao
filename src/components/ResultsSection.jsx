import { Suspense } from "react";
import ListingGrid from "./ListingGrid";
import GuardarPesquisaBtn from "./GuardarPesquisaBtn";
import { listings } from "../data.js";

function filter(params, mode) {
  let out = listings.slice();
  if (mode === "sale") out = out.filter((l) => l.price.period === "total");
  if (mode === "rent") out = out.filter((l) => l.price.period === "month");
  const loc = params.get("localizacao") || "";
  if (loc) out = out.filter((l) => l.location.id === loc);
  const cat = params.get("categoria") || "";
  if (cat) out = out.filter((l) => l.category === cat);
  const max = +(params.get("preco_max") || "") || null;
  if (max) out = out.filter((l) => l.price.amount <= max);
  const min = +(params.get("preco_min") || "") || null;
  if (min) out = out.filter((l) => l.price.amount >= min);
  return out;
}

const LABEL = { sale: "compra", rent: "arrendamento", all: "venda e arrendamento" };

export default function ResultsSection({ searchParams, mode }) {
  const params = new URLSearchParams(searchParams);
  const results = filter(params, mode);
  const label = LABEL[mode];
  return (
    <section className="properties" id="destaques" aria-label="Resultados de imóveis" style={{ paddingTop: 24 }}>
      <div className="container">
        <p className="prop-note" aria-live="polite">
          {results.length
            ? `${results.length} resultado(s) — ${label}.`
            : "Sem resultados — ajusta os filtros."}
          {results.length > 0 && (
            <Suspense fallback={null}>
              <GuardarPesquisaBtn />
            </Suspense>
          )}
        </p>
        <ListingGrid listings={results} />
      </div>
    </section>
  );
}
