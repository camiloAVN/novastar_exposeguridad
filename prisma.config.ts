import "dotenv/config";
import { defineConfig } from "prisma/config";
import { resolverDbUrl } from "./src/lib/db-url";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Ver src/lib/db-url.ts: acepta DIRECT_URL, DATABASE_URL, POSTGRES_URL o
    // PRISMA_DATABASE_URL, porque el nombre depende del proveedor y de cómo
    // se haya vinculado la base al proyecto.
    url: resolverDbUrl(),
  },
});
