/**
 * URL publica del sitio.
 *
 * En Vercel, `NEXT_PUBLIC_SITE_URL` es lo que se debe fijar al dominio
 * definitivo. Si falta, se cae a la URL que Vercel asigna al despliegue
 * (VERCEL_PROJECT_PRODUCTION_URL) para que los correos y el sitemap no
 * queden apuntando a localhost.
 */
function resolverSiteUrl(): string {
  const explicita = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicita) return explicita.replace(/\/$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;

  return "http://localhost:3001";
}

export const SITE_URL = resolverSiteUrl();
