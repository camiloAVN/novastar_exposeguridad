import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { exigirDbUrl } from "../src/lib/db-url";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: exigirDbUrl() }),
});

/** Coste de bcrypt. 12 ≈ 250 ms por verificacion: caro para un atacante, imperceptible al entrar. */
const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD = 12;

function abortar(mensaje: string): never {
  console.error(`✖ ${mensaje}`);
  process.exit(1);
}

async function main() {
  const name = process.env.SEED_ADMIN_NAME ?? "Administrador NovaStar";
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  // Sin valores por defecto a proposito: una contraseña quemada en el
  // codigo termina publicada en el repositorio y sirviendo en produccion.
  if (!email) {
    abortar("Falta SEED_ADMIN_EMAIL. Definelo en .env (o en las variables de Vercel).");
  }
  if (!password) {
    abortar("Falta SEED_ADMIN_PASSWORD. Definelo en .env (o en las variables de Vercel).");
  }
  if (password.length < MIN_PASSWORD) {
    abortar(`SEED_ADMIN_PASSWORD debe tener al menos ${MIN_PASSWORD} caracteres.`);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "SUPERADMIN" },
    create: { name, email, passwordHash, role: "SUPERADMIN" },
  });

  console.log(`✔ Administrador listo: ${admin.email}`);
  // La contraseña NO se imprime: los logs de build de Vercel quedan guardados.

  // Cualquier cuenta vieja sigue sirviendo para entrar. Si cambiaste el
  // correo del admin, la anterior hay que quitarla.
  const otras = await prisma.user.findMany({
    where: { email: { not: email } },
    select: { email: true },
  });

  if (otras.length > 0) {
    if (process.env.SEED_ADMIN_REMOVE_OTHERS === "true") {
      await prisma.user.deleteMany({ where: { email: { not: email } } });
      console.log(`✔ Eliminadas ${otras.length} cuenta(s) antigua(s): ${otras
        .map((u) => u.email)
        .join(", ")}`);
    } else {
      console.warn(
        `⚠ Existen otras cuentas que tambien pueden entrar al panel: ${otras
          .map((u) => u.email)
          .join(", ")}`,
      );
      console.warn(
        "  Para borrarlas: SEED_ADMIN_REMOVE_OTHERS=true npm run db:admin",
      );
    }
  }

  // Leads de ejemplo: solo para que el dashboard no arranque vacio mientras
  // se desarrolla. En produccion ensucian los datos reales de la feria, asi
  // que hay que pedirlos explicitamente.
  if (process.env.SEED_DEMO_LEADS !== "true") {
    console.log("· Leads de ejemplo omitidos (SEED_DEMO_LEADS!=true)");
    return;
  }

  const existingLeads = await prisma.lead.count();
  if (existingLeads === 0) {
    await prisma.lead.createMany({
      data: [
        {
          name: "Laura Restrepo",
          email: "laura.restrepo@ejemplo.com",
          phone: "+57 310 555 1234",
          company: "Audiovisuales Andina",
          productSlug: "mx40-pro",
          productName: "NovaStar MX40 Pro",
          message: "Necesito cotización para un LED de 6x3 m en un auditorio.",
          status: "NUEVO",
          emailSent: true,
        },
        {
          name: "Carlos Medina",
          email: "cmedina@ejemplo.com",
          phone: "3155559876",
          company: "Centro Comercial Vistas",
          productSlug: "taurus-tb60",
          productName: "NovaStar Taurus TB60",
          message: "Queremos administrar 12 pantallas desde una sola plataforma.",
          status: "CONTACTADO",
          emailSent: true,
        },
        {
          name: "Diana Gómez",
          email: "diana.gomez@ejemplo.com",
          phone: "+57 601 555 4477",
          productSlug: "asesoria-general",
          productName: "Aún no lo sé / necesito asesoría",
          status: "NUEVO",
          emailSent: false,
        },
      ],
    });
    console.log("✔ 3 leads de ejemplo creados");
  }
}

main()
  .catch((error) => {
    console.error("✖ Error ejecutando el seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
