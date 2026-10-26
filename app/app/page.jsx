/* Tela "Descobrir" — Portal clássico (filtros retráteis + resultados + mapa lateral
   com detalhes enriquecidos). Fiel ao HTML de referência "V6 — Detalhes Completos". */
import DescobrirView from "../../src/components/DescobrirView";

export const metadata = { title: "casas.ao — Descobrir imóveis", robots: { index: false } };

export default function DescobrirPage() {
  return <DescobrirView />;
}
