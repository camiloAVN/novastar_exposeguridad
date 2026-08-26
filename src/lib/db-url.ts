/**
 * Resuelve la cadena de conexión a Postgres.
 *
 * Se prueban varios nombres porque cada proveedor inyecta el suyo y no
 * siempre se llama `DATABASE_URL`:
 *
 *   DIRECT_URL          conexión directa; solo la usan las migraciones cuando
 *                       el proveedor separa pooler y directa (Neon, Supabase).
 *   DATABASE_URL        el nombre estándar.
 *   POSTGRES_URL        el que inyecta la integración de Vercel.
 *   PRISMA_DATABASE_URL el que inyecta Prisma Postgres.
 *
 * Con Prisma Postgres las tres últimas traen la misma cadena, pero cuál de
 * ellas llega a existir depende de cómo se haya vinculado la base al
 * proyecto, así que se aceptan todas.
 *
 * Este archivo lo comparten la app (`src/lib/prisma.ts`) y el CLI
 * (`prisma.config.ts`), para que ambos resuelvan igual y no se pueda dar el
 * caso de que uno conecte y el otro no.
 */

/** Nombres aceptados, en orden de preferencia. */
const CANDIDATOS = [
  "DIRECT_URL",
  "DATABASE_URL",
  "POSTGRES_URL",
  "PRISMA_DATABASE_URL",
] as const;

/** Devuelve la primera cadena no vacía, o `undefined` si no hay ninguna. */
export function resolverDbUrl(): string | undefined {
  for (const nombre of CANDIDATOS) {
    const valor = process.env[nombre]?.trim();
    if (valor) return valor;
  }
  return undefined;
}

/**
 * Igual que `resolverDbUrl` pero falla con un mensaje que dice qué hacer.
 * "Connection url is empty" no le sirve a nadie a las 11 de la noche.
 */
export function exigirDbUrl(): string {
  const url = resolverDbUrl();
  if (url) return url;

  throw new Error(
    "No hay cadena de conexión a la base de datos.\n" +
      `Se buscó en: ${CANDIDATOS.join(", ")}.\n` +
      "En local: revisa el archivo .env.\n" +
      "En Vercel: Settings -> Environment Variables. Si creaste la base " +
      "desde Storage, comprueba que esté vinculada a ESTE proyecto y que " +
      "la variable esté marcada para el entorno que estás desplegando.",
  );
}
