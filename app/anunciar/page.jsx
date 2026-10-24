/* Anunciar imóvel — coberta server: metadados; form real vive em form.jsx (client) */
import { Suspense } from "react";
import AnunciarForm from "./form";

export const metadata = {
  title: "Anunciar imóvel — casas.ao",
  description: "Publica o teu imóvel no casas.ao: venda ou arrendamento com contacto direto e verificado.",
  alternates: { canonical: "/anunciar" },
};

export default async function AnunciarPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <Suspense fallback={null}>
      <AnunciarForm editarId={sp.editar || ""} />
    </Suspense>
  );
}
