import { Suspense } from "react";
import BuscarView from "../../../src/components/BuscarView";

export const metadata = { title: "casas.ao — Buscar imóveis", robots: { index: false } };

export default function BuscarPage() {
  return (
    <Suspense fallback={null}>
      <BuscarView />
    </Suspense>
  );
}
