import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

/**
 * Primer candado de /dashboard (el segundo es el `auth()` del layout).
 *
 * Antes se llamaba `src/middleware.ts`; Next 16 renombró la convención a
 * `proxy` y avisa en cada build mientras el nombre viejo siga existiendo.
 *
 * Usa solo la configuración edge-safe: aquí no se pueden usar Prisma ni
 * bcrypt, por eso `auth.config.ts` va separado de `auth.ts`.
 */
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/dashboard/:path*"],
};
