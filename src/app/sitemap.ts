import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { SITE_URL } from "@/lib/site";

/** Solo las paginas publicas. */
export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();

  const fijas = ["", "/landing", "/contacto"].map((ruta) => ({
    url: `${SITE_URL}${ruta}`,
    lastModified: ahora,
    changeFrequency: "weekly" as const,
    priority: ruta === "" ? 1 : 0.8,
  }));

  const productos = PRODUCTS.map((producto) => ({
    url: `${SITE_URL}/productos/${producto.slug}`,
    lastModified: ahora,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...fijas, ...productos];
}
