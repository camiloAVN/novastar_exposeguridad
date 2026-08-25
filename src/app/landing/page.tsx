import type { Metadata } from "next";
import { Navbar } from "@/components/site/navbar";
import { Hero } from "@/components/site/hero";
import { Stats } from "@/components/site/stats";
import { ProductCatalog } from "@/components/site/product-catalog";
import { Solutions } from "@/components/site/solutions";
import { About } from "@/components/site/about";
import { CtaSection } from "@/components/site/cta-section";
import { Footer } from "@/components/site/footer";
import { ContactModal } from "@/components/site/contact-modal";

/**
 * Landing completa (hero, catálogo, soluciones, nosotros...).
 *
 * Vivía en `/` hasta que la home pasó a ser el portal de accesos rápidos.
 * Se conserva entera y accesible en `/landing` para reutilizarla más adelante.
 */
export const metadata: Metadata = {
  title: "Soluciones LED",
  description:
    "Controladores, procesadores de video, tarjetas receptoras y plataformas en la nube para pantallas LED profesionales.",
};

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <ProductCatalog />
        <Solutions />
        <About />
        <CtaSection />
      </main>
      <Footer />
      <ContactModal />
    </>
  );
}
