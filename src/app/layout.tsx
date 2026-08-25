import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Base para las URLs absolutas de Open Graph y del sitemap.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NovaStar | Control y visualización LED profesional",
    template: "%s | NovaStar",
  },
  description:
    "Controladores, procesadores de video, tarjetas receptoras y plataformas en la nube para pantallas LED profesionales.",
  keywords: [
    "NovaStar",
    "pantallas LED",
    "controlador LED",
    "procesador de video",
    "tarjeta receptora",
    "videowall",
  ],
  openGraph: {
    title: "NovaStar | Control y visualización LED profesional",
    description:
      "Soluciones completas de control LED: controladores todo en uno, procesadores de video, tarjetas receptoras y software en la nube.",
    type: "website",
    locale: "es_CO",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
