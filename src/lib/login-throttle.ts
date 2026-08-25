import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Freno de fuerza bruta para el login del panel.
 *
 * El contador vive en Postgres a proposito. `src/lib/rate-limit.ts` usa un
 * Map en memoria y sirve para el formulario publico, pero en Vercel cada
 * peticion puede caer en una instancia distinta (o en una recien arrancada),
 * asi que un contador en memoria no detiene un ataque: basta con reintentar
 * hasta que toque una instancia limpia. La base es el unico estado que todas
 * las instancias comparten.
 *
 * Se cuentan dos claves por intento:
 *   - `email:<correo>`  frena el ataque contra una cuenta concreta.
 *   - `ip:<ip>`         frena el barrido de muchos correos desde un origen.
 * Si cualquiera de las dos esta bloqueada, no se verifica la contrasena.
 */

const MAX_ATTEMPTS = readNumber(process.env.LOGIN_MAX_ATTEMPTS, 5);
const LOCK_MINUTES = readNumber(process.env.LOGIN_LOCK_MINUTES, 15);

/** Ventana tras la cual un intento fallido viejo deja de contar. */
const WINDOW_MINUTES = 60;

/** El barrido por IP es mas permisivo: varios admins pueden salir por la misma IP. */
const IP_MULTIPLIER = 4;

export type ThrottleVerdict =
  | { blocked: false }
  | { blocked: true; retryAfterSeconds: number };

function readNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

function keysFor(email: string, ip: string): string[] {
  return [`email:${email.toLowerCase().trim()}`, `ip:${ip}`];
}

function limitFor(key: string): number {
  return key.startsWith("ip:") ? MAX_ATTEMPTS * IP_MULTIPLIER : MAX_ATTEMPTS;
}

/**
 * ¿Se puede intentar el login? Se llama ANTES de comparar la contrasena
 * para que un ataque no consuma CPU en bcrypt.
 */
export async function checkLoginThrottle(
  email: string,
  ip: string,
): Promise<ThrottleVerdict> {
  const now = new Date();

  try {
    const rows = await prisma.loginAttempt.findMany({
      where: { key: { in: keysFor(email, ip) } },
    });

    let longest = 0;
    for (const row of rows) {
      if (row.lockedUntil && row.lockedUntil > now) {
        longest = Math.max(longest, row.lockedUntil.getTime() - now.getTime());
      }
    }

    if (longest > 0) {
      return { blocked: true, retryAfterSeconds: Math.ceil(longest / 1000) };
    }
    return { blocked: false };
  } catch (error) {
    // Si la base falla, el login ya va a fallar de todos modos por el
    // findUnique del usuario. No se bloquea el acceso por un error del freno.
    console.error("[login-throttle] no se pudo leer el contador:", error);
    return { blocked: false };
  }
}

/** Suma un fallo a las dos claves y bloquea si se pasa del limite. */
export async function registerLoginFailure(
  email: string,
  ip: string,
): Promise<void> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - WINDOW_MINUTES * 60_000);

  await Promise.all(
    keysFor(email, ip).map(async (key) => {
      try {
        const existing = await prisma.loginAttempt.findUnique({ where: { key } });

        // Los fallos de hace mas de una hora no cuentan: el contador reinicia.
        const previous =
          existing && existing.lastFailAt > windowStart ? existing.failures : 0;
        const failures = previous + 1;
        const limit = limitFor(key);
        const lockedUntil =
          failures >= limit
            ? new Date(now.getTime() + LOCK_MINUTES * 60_000)
            : null;

        await prisma.loginAttempt.upsert({
          where: { key },
          create: { key, failures, lockedUntil, lastFailAt: now },
          update: { failures, lockedUntil, lastFailAt: now },
        });
      } catch (error) {
        console.error(`[login-throttle] no se pudo anotar el fallo (${key}):`, error);
      }
    }),
  );
}

/** Login correcto: se limpia el contador de esa cuenta y esa IP. */
export async function registerLoginSuccess(
  email: string,
  ip: string,
): Promise<void> {
  try {
    await prisma.loginAttempt.deleteMany({
      where: { key: { in: keysFor(email, ip) } },
    });
  } catch (error) {
    console.error("[login-throttle] no se pudo limpiar el contador:", error);
  }
}

/** Mensaje para el usuario cuando quedo bloqueado. */
export function lockMessage(retryAfterSeconds: number): string {
  const minutos = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `Demasiados intentos fallidos. Vuelve a intentarlo en ${minutos} minuto${
    minutos === 1 ? "" : "s"
  }.`;
}
