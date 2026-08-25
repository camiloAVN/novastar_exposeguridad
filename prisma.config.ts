import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // El CLI (migraciones, studio, seed) usa la conexion DIRECTA cuando
    // existe. En produccion DATABASE_URL apunta al pooler (pgbouncer) y
    // ahi las migraciones fallan: no soporta sentencias preparadas ni
    // bloqueos de sesion. En local DIRECT_URL va vacia y se usa la misma.
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
