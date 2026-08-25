import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /robots.txt
 *
 * El panel y el login quedan fuera del indice. No es una medida de
 * seguridad (robots.txt no impide entrar), sino de higiene: que la URL
 * del panel no aparezca en Google durante la feria.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/dashboard/", "/login", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
