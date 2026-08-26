import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { exigirDbUrl } from "@/lib/db-url";

/**
 * Cliente único de Prisma, creado de forma perezosa.
 *
 * El "perezosa" no es un capricho: `next build` importa este módulo al
 * recolectar los datos de las páginas, y en ese momento **no hay base de
 * datos** (en Vercel las variables de la base pueden no estar disponibles
 * durante el build, y de todos modos compilar no debería necesitarla). Si el
 * cliente se construyera al importar, el build entero se caería con
 * "Failed to collect page data".
 *
 * Con el Proxy, la conexión se abre en la primera consulta real, ya en
 * tiempo de ejecución. Así el build nunca toca la base y el error por falta
 * de configuración aparece donde es útil: al servir una petición.
 *
 * En desarrollo la instancia se guarda en `globalThis` para que el hot
 * reload no abra una piscina de conexiones nueva en cada cambio.
 */
const crearCliente = () =>
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: exigirDbUrl() }),
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof crearCliente>;
};

let instancia: ReturnType<typeof crearCliente> | undefined;

function obtenerCliente(): ReturnType<typeof crearCliente> {
  if (!instancia) {
    instancia = globalForPrisma.prisma ?? crearCliente();
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = instancia;
    }
  }
  return instancia;
}

export const prisma = new Proxy({} as ReturnType<typeof crearCliente>, {
  get(_destino, propiedad) {
    const cliente = obtenerCliente();
    const valor = Reflect.get(cliente, propiedad, cliente);
    // Los métodos ($transaction, $disconnect...) se atan al cliente real;
    // los delegados de modelo (prisma.lead, prisma.user) se devuelven tal cual.
    return typeof valor === "function" ? valor.bind(cliente) : valor;
  },
});
