import { Suspense } from "react";
import AppShell from "../../src/components/AppShell";

export const metadata = {
  title: "casas.ao — A tua casa num só lugar",
  description: "Aplicação casas.ao: descobre, busca e guarda os teus imóveis favoritos em Angola.",
  robots: { index: false },
};

export default function AppLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
