import { Suspense } from "react";
import ResultsSection from "../../src/components/ResultsSection";
import FilterBar from "../../src/components/FilterBar";

export const metadata = {
  title: "Imóveis em Angola — comprar e arrendar | casas.ao",
  description: "Moradias, apartamentos, terrenos, escritórios e quartos à venda e para arrendar em Luanda, Benguela, Huíla e todo o país.",
  alternates: { canonical: "/imoveis" },
};

export default async function ImoveisPage({ searchParams }) {
  const sp = await searchParams;
  const transacao = sp.transacao;
  const mode = transacao === "comprar" ? "sale" : transacao === "arrendar" ? "rent" : "all";
  return (
    <>
      <Suspense fallback={null}>
        <FilterBar />
      </Suspense>
      <ResultsSection searchParams={new URLSearchParams(sp)} mode={mode} />
    </>
  );
}
