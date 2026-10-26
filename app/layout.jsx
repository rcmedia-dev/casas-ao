import "./globals.css";
import Script from "next/script";
import SiteChrome from "../src/components/SiteChrome";

const SITE = "https://casas.ao";

export const metadata = {
  metadataBase: new URL(SITE),
  title: "casas.ao — Encontra a tua próxima casa em Angola",
  description:
    "Milhares de imóveis para comprar e arrendar em Luanda, Benguela, Huíla e todo o país. Fala direto com o anunciante.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_AO",
    siteName: "casas.ao",
    title: "casas.ao — Encontra a tua próxima casa em Angola",
    description:
      "Milhares de imóveis para comprar e arrendar em Luanda, Benguela, Huíla e todo o país.",
    url: SITE,
    images: [{ url: `${SITE}/og-cover.jpg` }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "casas.ao",
  url: `${SITE}/`,
  inLanguage: "pt-AO",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-AO">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
        precedence="default"
      />
      <body>
        <script>{`window.dataLayer=window.dataLayer||[];`}</script>
        <Script src="https://unpkg.com/@phosphor-icons/web" strategy="afterInteractive" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a className="skip" href="#conteudo">Saltar para o conteúdo</a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
