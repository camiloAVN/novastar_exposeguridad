import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const enDesarrollo = process.env.NODE_ENV === "development";

/**
 * IPs locales de esta máquina.
 *
 * `next dev` responde 403 a los chunks de /_next/static/* cuando la petición
 * llega desde un origen distinto de localhost. Al probar el sitio desde el
 * celular por la IP de la red, la página se ve (viene renderizada del
 * servidor) pero React no hidrata y ningún botón responde.
 *
 * Se calculan en tiempo de ejecución para que sigan funcionando aunque el
 * router asigne otra IP. Solo se usan en desarrollo: en producción no tiene
 * sentido incrustar las IPs de la máquina donde se hizo el build.
 */
function localNetworkOrigins(): string[] {
  const origins = new Set<string>();

  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4" && !address.internal) {
        origins.add(address.address);
      }
    }
  }

  // Permite añadir orígenes extra sin tocar el código:
  // DEV_ORIGINS="mi-pc.local,192.168.1.50"
  for (const extra of (process.env.DEV_ORIGINS ?? "").split(",")) {
    const trimmed = extra.trim();
    if (trimmed) origins.add(trimmed);
  }

  return [...origins];
}

/**
 * Cabeceras de seguridad para todo el sitio.
 *
 * No se define un Content-Security-Policy completo: Next inyecta estilos y
 * scripts en línea, y una CSP mal calibrada rompe la hidratación en silencio
 * (mismo síntoma que ya costó una sesión con `allowedDevOrigins`). Sí se
 * fija `frame-ancestors`, que es la parte de CSP que no depende de eso y es
 * la que de verdad importa aquí: evita que el panel se embeba en un iframe
 * ajeno para robar clics.
 */
const cabecerasSeguridad = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "bcryptjs", "exceljs"],
  // No anunciar la versión del framework.
  poweredByHeader: false,
  ...(enDesarrollo ? { allowedDevOrigins: localNetworkOrigins() } : {}),

  async headers() {
    return [
      {
        source: "/:path*",
        headers: cabecerasSeguridad,
      },
      {
        // Refuerzo sobre el `robots` de los metadatos: aunque alguien
        // enlace el panel, los buscadores no lo indexan.
        source: "/dashboard/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      {
        source: "/login",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        // Los catálogos son archivos grandes y fijos: que el CDN los
        // sirva desde caché en vez de repetir la descarga de origen.
        source: "/catalogos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
