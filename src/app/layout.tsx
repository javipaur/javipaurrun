import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SessionProvider from "@/components/SessionProvider";
import ThemeProvider from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/Toast";
import { I18nProvider } from "@/lib/i18n/provider";
import PWARegister from "@/components/PWARegister";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import { OrganizationJsonLd, WebSiteJsonLd } from "@/components/JsonLd";
import { envSiteUrl } from "@/lib/site-url";
import { getLastSync } from "@/lib/data-quality";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow",
  display: "swap",
});

export function generateMetadata(): Metadata {
  // Sin `headers()` aqui: leer el host en el layout convertia las 2.600 paginas
  // del sitemap en dinamicas (no-store) y anulaba el ISR.
  const base = new URL(envSiteUrl());

  return {
    metadataBase: base,
    openGraph: {
      siteName: "RunHub",
      locale: "es_ES",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
    title: {
      default: "RunHub | Carreras populares en España",
      template: "%s | RunHub",
    },
    description:
      "Calendario de carreras populares en España: asfalto, trail, medias maratones, maratones y marchas. Busca por provincia, distancia o fecha y encuentra tu próxima carrera.",
    applicationName: "RunHub",
    generator: "Next.js",
    keywords: [
      "carreras populares",
      "calendario carreras España",
      "carreras running",
      "trail",
      "ciclismo",
      "triatlón",
      "natación",
      "hyrox",
      "inscripciones carreras",
      "carreras cerca de mí",
    ],
    category: "sports",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "RunHub",
    },
    icons: {
      icon: [
        { url: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
        { url: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
    },
    formatDetection: {
      telephone: false,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#14271f",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lastSync = await getLastSync();

  return (
    <html lang="es" className={`${inter.variable} ${barlow.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh flex flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-action focus:text-chalk focus:font-semibold focus:text-sm"
        >
          Saltar al contenido
        </a>
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <I18nProvider>
          <ThemeProvider>
            <SessionProvider>
              <ToastProvider>
                <Header />
                <main id="main" className="flex-1">{children}</main>
                <Footer lastSync={lastSync} />
                <PWARegister />
                <PWAInstallPrompt />
              </ToastProvider>
            </SessionProvider>
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
