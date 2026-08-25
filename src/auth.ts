import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { headers } from "next/headers";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import {
  checkLoginThrottle,
  registerLoginFailure,
  registerLoginSuccess,
} from "@/lib/login-throttle";

/**
 * Hash de descarte con el que se compara cuando el correo no existe.
 * Sirve para que el tiempo de respuesta sea el mismo exista o no la cuenta:
 * sin esto, un atacante mide la latencia y descubre correos validos.
 */
const HASH_SENUELO =
  "$2a$12$1lJm2u0ZBFHQOTsVpQ3aVeCEXo3lkOtLPHNTgUgpFdeIC0G0YtUqK";

/** IP del cliente. Auth.js pasa la Request; si no llega, se leen los headers. */
async function resolverIp(request?: Request): Promise<string> {
  const desde = (get: (name: string) => string | null) => {
    const forwarded = get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    return get("x-real-ip") ?? null;
  };

  if (request) {
    const ip = desde((name) => request.headers.get(name));
    if (ip) return ip;
  }

  try {
    const lista = await headers();
    return desde((name) => lista.get(name)) ?? "desconocida";
  } catch {
    return "desconocida";
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credenciales",
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const ip = await resolverIp(request);

        // El freno va aqui y no solo en la server action porque
        // /api/auth/callback/credentials es una ruta publica: se le puede
        // hacer POST directo sin pasar por el formulario. Este es el
        // unico punto por el que obligatoriamente pasa todo intento.
        const veredicto = await checkLoginThrottle(email, ip);
        if (veredicto.blocked) {
          console.warn(`[auth] intento bloqueado (${email} desde ${ip})`);
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          // Comparación falsa para que el tiempo de respuesta no delate
          // si el correo existe o no.
          await bcrypt.compare(password, HASH_SENUELO);
          await registerLoginFailure(email, ip);
          return null;
        }

        const passwordOk = await bcrypt.compare(password, user.passwordHash);
        if (!passwordOk) {
          await registerLoginFailure(email, ip);
          console.warn(`[auth] contraseña incorrecta (${email} desde ${ip})`);
          return null;
        }

        await registerLoginSuccess(email, ip);
        await prisma.user
          .update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
          .catch(() => {
            // La marca de auditoria no debe impedir el ingreso.
          });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
});
