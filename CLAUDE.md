# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Landing de NovaStar (control y visualización LED) con captación de leads y
panel privado de administradores. El código y los comentarios están en español;
mantén ese idioma.

## Comandos

```bash
npm run dev          # desarrollo en http://localhost:3001
npm run build        # prisma generate + next build (no toca la base de datos)
npm run lint         # eslint (sin argumentos: usa eslint.config.mjs)
npm run setup        # docker + migración + seed, todo de una

npm run db:up        # Postgres (5434) + Adminer (8081)
npm run db:migrate   # prisma migrate dev
npm run db:admin     # crea/actualiza el admin desde SEED_ADMIN_*
npm run db:seed      # lo mismo, vía el CLI de Prisma
npm run db:deploy    # aplica migraciones pendientes (producción)
npm run db:studio    # Prisma Studio
npm run db:reset     # borra el volumen y vuelve a levantar
```

No hay framework de tests. La verificación se ha hecho con `curl` contra las
rutas de API y con Playwright instalado en el scratchpad (fuera del proyecto)
para el comportamiento en móvil.

Admin del seed: no hay credenciales por defecto. Se toman de `SEED_ADMIN_EMAIL`
y `SEED_ADMIN_PASSWORD` en `.env` (que está gitignoreado) y el seed aborta si
faltan o si la contraseña tiene menos de 12 caracteres. **No escribas
credenciales reales en este archivo ni en el README**: ambos se suben al repo.

## Puertos: no son los de por defecto

En la máquina donde se creó el proyecto los puertos 3000, 5432 y 5433 estaban
ocupados por otros contenedores. Por eso: **app 3001, Postgres 5434, Adminer
8081**. Están fijados en `package.json`, `docker-compose.yml` y `.env`. Si
cambias uno, cámbialo en los tres.

## Trampas conocidas (no "arreglar" sin leer esto)

**El build no debe tocar la base de datos.** `npm run build` es solo
`prisma generate && next build`. Las migraciones van aparte
(`npm run db:deploy`). Tenerlas en el build hacía que cualquier despliegue
fallara si la base no respondía, y en Vercel las variables de la base pueden
no estar durante el build ("Connection url is empty").

Ligado a eso: `src/lib/prisma.ts` crea el cliente **de forma perezosa** (un
Proxy). `next build` importa ese módulo al recolectar los datos de las
páginas; si el cliente se construyera al importar, el build se caería con
"Failed to collect page data" cuando no hay conexión. La URL se resuelve en
`src/lib/db-url.ts`, que acepta `DIRECT_URL`, `DATABASE_URL`, `POSTGRES_URL`
o `PRISMA_DATABASE_URL` porque el nombre depende del proveedor.

**`allowScripts` en `package.json`: no lo borres.** npm 12 (el que usa Vercel)
bloquea los scripts de instalación de las dependencias por defecto. Sin esa
lista, el `postinstall` de `@prisma/engines` no descarga el `schema-engine`
(20 MB) y **`prisma migrate deploy` falla en el build de Vercel**. El aviso
engaña porque sale como `npm warn`, no como error, y el fallo aparece varios
pasos después. Los cuatro aprobados son legítimos: `@prisma/engines` y `prisma`
(binarios del motor), `esbuild` (viene de `tsx`, lo usa el seed) y
`unrs-resolver` (resolvedor nativo de `eslint-config-next`). npm 11 en local
ignora el campo, así que esto solo se nota al desplegar.

**`src/proxy.ts`, no `src/middleware.ts`.** Next 16 renombró la convención;
con el nombre viejo el build avisa en cada compilación. Es el mismo archivo
con el mismo `config.matcher`.

**Versiones fijadas a propósito.** No subas estas dos:
- `typescript@6` — con TS 7 `typescript-eslint` falla ("does not support TS 7.0")
  y `npm run lint` se cae entero. El build sí funcionaba, el lint no.
- `eslint@9` — con ESLint 10 el `eslint-plugin-react` que trae
  `eslint-config-next@16` revienta con `contextOrFilename.getFilename is not a
  function`.

**`allowedDevOrigins` en `next.config.ts`.** `next dev` responde **403 a los
chunks de `/_next/static/*`** cuando el origen no es `localhost`. Síntoma
engañoso: al abrir el sitio desde el celular por la IP de la red la página se ve
perfecta (viene del servidor) pero **React no hidrata y ningún botón responde**.
`next.config.ts` detecta las IPv4 de la máquina en tiempo de ejecución para
evitarlo; se pueden añadir más con `DEV_ORIGINS="host1,host2"`. Solo afecta a
desarrollo.

**Prisma 7, no 6.** Diferencias que rompen si asumes la API vieja:
- La configuración vive en `prisma.config.ts`, **no** en la clave `prisma` de
  `package.json` (ahí también está el `seed`).
- El cliente se genera en `src/generated/prisma` (gitignored). Tras clonar o
  cambiar el esquema hay que correr `prisma generate`; `npm run build` ya lo hace.
- Se importa de `@/generated/prisma/client`, no de `@prisma/client`.
- **Requiere driver adapter**: `new PrismaClient({ adapter: new PrismaPg({...}) })`.
  Sin él no conecta.

## Arquitectura

**El catálogo es una sola fuente de verdad.** `src/data/products.ts` alimenta la
landing, las fichas técnicas, el footer y los filtros del dashboard. Agregar un
producto ahí lo propaga a todo; no hay tabla de productos en la base de datos.
`Lead.productSlug` referencia esos slugs y `Lead.productName` guarda el nombre
del momento del envío (histórico, sobrevive a que renombres el producto).

**El formulario ya no pregunta por el producto.** El cliente quitó el
desplegable: la mayoría de los leads los carga el propio equipo comercial desde
su tabla. `productSlug` es **opcional** en `src/lib/validations.ts` y solo llega
cuando el visitante entra desde la ficha de un producto (viaja oculto, no hay
campo visible). Cuando no llega, `src/app/api/leads/route.ts` guarda
`asesoria-general`, que ya existe en el catálogo y sigue siendo filtrable. Las
columnas de la base siguen siendo `NOT NULL`: no mandes `undefined`.

**No hay correo automático ni límite por IP.** Los dos se quitaron a pedido del
cliente. `POST /api/leads` valida con Zod, descarta bots con el honeypot y
guarda; nada más. No vuelvas a meter Resend ni un rate limit en esa ruta sin que
lo pidan. Las columnas `emailSent` / `emailMessageId` siguen en el esquema a
propósito —era un cambio "por ahora"— pero ya no las escribe ni las lee nadie;
borrarlas exigiría una migración.

**La exportación del dashboard es un `.xlsx`, no un CSV.** El CSV separado por
comas caía entero en la columna A al abrirlo en Excel en español (que usa `;`
como separador de lista). Ahora `src/lib/leads-workbook.ts` arma la hoja con
exceljs y `POST /api/leads/export` la sirve; el cliente manda los ids que tiene
filtrados en pantalla. exceljs es Node puro: la ruta fija `runtime = "nodejs"` y
el paquete está en `serverExternalPackages` para que Next no lo empaquete.
Ojo con las fechas: Excel las guarda sin zona horaria y exceljs serializa los
componentes UTC, así que `aHoraDeBogota()` las corre a la hora local antes de
escribirlas. Sin eso, en Vercel (que corre en UTC) todo aparecería 5 horas
adelantado.

**El login tiene freno de fuerza bruta en la base, no en memoria.**
`src/lib/login-throttle.ts` cuenta los fallos en la tabla `login_attempts`. Tiene
que vivir en Postgres: en Vercel cada petición puede caer en una instancia
distinta, así que un contador en memoria se reinicia solo y no frena nada (por
eso también se borró `src/lib/rate-limit.ts`, que era un Map en memoria). El
bloqueo se aplica dentro de `authorize()` en `src/auth.ts` porque
`/api/auth/callback/credentials` acepta POST directo sin pasar por el
formulario; la comprobación en la server action solo existe para poder mostrar
los minutos que faltan.

**Auth.js está partido en dos archivos a propósito.** `src/auth.config.ts` es
edge-safe (sin Prisma ni bcrypt) y es lo único que consume `src/proxy.ts`;
`src/auth.ts` añade el provider de credenciales con bcrypt y Prisma. Si metes
Prisma en `auth.config.ts` el proxy deja de compilar. Sesión JWT (8 h), sin
tablas de Auth.js: los administradores son el modelo `User`. `/dashboard` está
protegido dos veces (`src/proxy.ts` + `auth()` en el layout).

**Zustand, tres stores separados** (`src/store/`): `ui-store` (nav móvil, modal de
contacto, filtro del catálogo), `lead-form-store` (valores del formulario,
persistido en sessionStorage) y `leads-store` (datos y filtros del dashboard, con
`selectFilteredLeads` como selector derivado en vez de estado duplicado).

**Validación compartida.** `src/lib/validations.ts` se usa en cliente y servidor;
el schema es el mismo, así que un cambio de reglas aplica en ambos lados.

## Detalles de UI que ya costaron una sesión

- Los fondos decorativos (`nova-grid-bg`, halos con `blur`) llevan
  `pointer-events-none`: son capas `absolute inset-0` que si no interceptan toques.
- Los botones de menú son de 44×44 (`h-11 w-11`), mínimo táctil recomendado.
- El panel del menú móvil es desplazable (`max-h-[calc(100dvh-4.5rem)]
  overflow-y-auto`) porque en horizontal no cabía y sus últimos enlaces quedaban
  inalcanzables.
- El logo va en un solo componente, `src/components/site/logo.tsx`. El PNG es
  larguísimo (19664×3661): se fija la altura por clase y el ancho se calcula
  solo. Es la versión blanca, así que solo sirve sobre fondos oscuros.
- Tema y utilidades propias (`nova-container`, `nova-card`, colores `night-*`,
  `nova-*`, `plasma-*`) se definen con `@theme` en `src/app/globals.css`
  (Tailwind v4, sin `tailwind.config`).
