import "./globals.css";
import "./home.css";
import "./dashboard/dashboard.css";
import { Suspense } from "react";
import CasaHeader from "../src/components/CasaHeader";
import CasaFooter from "../src/components/CasaFooter";
import Flash from "../src/components/Flash";

export const metadata = {
  title: "Casas.ao — Imóveis em Angola",
  description: "Milhares de imóveis para comprar e arrendar em Angola. Simples, rápido e sem complicações.",
  icons: { icon: "/Casas_ao_Fivicon1.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" className="scroll-smooth" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/regular/style.css"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/fill/style.css"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />
      </head>
      <body className="bg-body text-ink leading-relaxed antialiased font-sans">
        <CasaHeader />
        <Suspense fallback={null}>
          <Flash />
        </Suspense>
        <main>{children}</main>
        <CasaFooter />
      </body>
    </html>
  );
}
