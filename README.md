# NovaStar — Landing + captación de leads

Sitio web de NovaStar construido con **Next.js 16 (App Router)**, **Prisma 7 + PostgreSQL**,
**Zustand**, **Auth.js v5** y **Resend**.

Incluye:

- **Landing** con el catálogo completo de productos y sus fichas técnicas.
- **Página de contacto** con formulario que guarda los interesados (leads) en la base de datos.
- **Correo automático** de agradecimiento con Resend, personalizado con el nombre del interesado.
- **Login privado** para administradores y **dashboard** con la ventana de *Leads*.

---

## Requisitos

- Node.js 20 o superior
- Docker Desktop (para la base de datos de pruebas)

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Crear el archivo de variables de entorno
cp .env.example .env       # en PowerShell: Copy-Item .env.example .env

# 3. Levantar Postgres, aplicar migraciones y crear el administrador
npm run setup

# 4. Arrancar el sitio
npm run dev
```

El sitio queda en **http://localhost:3001**.

> Los puertos 3000, 5432 y 5433 ya estaban ocupados por otros contenedores en la
> máquina donde se creó el proyecto, por eso la app usa el **3001**, Postgres el
> **5434** y Adminer el **8081**. Si en tu equipo están libres, puedes cambiarlos
> en `package.json`, `docker-compose.yml` y `.env`.

### Probar desde el celular (misma red Wi-Fi)

Abre `http://TU-IP-LOCAL:3001` en el teléfono (en Windows, la IP sale con
`ipconfig`).

`next dev` responde **403 a los chunks de `/_next/static/*`** cuando la petición
llega desde un origen distinto de `localhost`. El resultado es engañoso: la
página se ve bien —viene renderizada del servidor— pero **React no hidrata y
ningún botón responde** (el menú hamburguesa, el modal de contacto, etc.).

Por eso `next.config.ts` calcula las IPs de la máquina y las pasa a
`allowedDevOrigins`. Si necesitas autorizar un origen extra (un dominio `.local`,
un túnel tipo ngrok), agrégalo sin tocar el código:

```env
DEV_ORIGINS="mi-pc.local,192.168.1.50"
```

Después de cambiar `next.config.ts` o `DEV_ORIGINS`, reinicia `npm run dev`.

> Esto solo aplica a desarrollo. En producción (`npm run build && npm run start`)
> los archivos se sirven normalmente y no hay restricción de origen.

### Credenciales del administrador

**No hay usuario ni contraseña por defecto, ni aquí ni en el código.** El
administrador se crea con lo que pongas en `.env`:

```env
SEED_ADMIN_NAME="Administrador NovaStar"
SEED_ADMIN_EMAIL="tu-correo@dominio.com"
SEED_ADMIN_PASSWORD="minimo-12-caracteres"
```

Luego `npm run db:admin`. Si falta el correo o la contraseña, o si la
contraseña tiene menos de 12 caracteres, el seed aborta en vez de crear una
cuenta débil. La contraseña nunca se imprime en consola: los logs de build
de Vercel quedan archivados.

Para cambiar la contraseña más adelante basta con editar `SEED_ADMIN_PASSWORD`
y volver a correr `npm run db:admin` (hace *upsert* sobre el mismo correo).

Si cambias el **correo** del administrador, la cuenta anterior sigue sirviendo
para entrar. El seed te avisa y la borra si se lo pides:

```bash
SEED_ADMIN_REMOVE_OTHERS=true npm run db:admin
```

---

## Scripts

| Script             | Qué hace                                                |
| ------------------ | ------------------------------------------------------- |
| `npm run dev`      | Servidor de desarrollo en el puerto 3001                |
| `npm run build`    | Cliente de Prisma + `migrate deploy` + compilar (es el que usa Vercel) |
| `npm run build:local` | Igual pero sin aplicar migraciones                   |
| `npm run start`    | Sirve la build de producción                            |
| `npm run lint`     | ESLint                                                  |
| `npm run db:up`    | Levanta Postgres + Adminer con Docker                   |
| `npm run db:down`  | Detiene los contenedores                                |
| `npm run db:reset` | Borra el volumen y vuelve a levantar la base            |
| `npm run db:migrate` | Crea/aplica migraciones                               |
| `npm run db:seed`  | Igual que `db:admin`, vía el CLI de Prisma              |
| `npm run db:admin` | Crea/actualiza el administrador                         |
| `npm run db:deploy`| Aplica migraciones pendientes (`prisma migrate deploy`) |
| `npm run db:studio`| Abre Prisma Studio                                      |
| `npm run setup`    | Docker + migración + seed en un solo comando            |

**Adminer** (cliente web de la base de datos): http://localhost:8081
Servidor `db`, usuario `novastar`, contraseña `novastar`, base `novastar`.

---

## Configurar el envío de correos (Resend)

1. Crea una cuenta en [resend.com](https://resend.com) y genera una API key.
2. Ponla en `.env`:

```env
RESEND_API_KEY="re_xxxxxxxxxxxx"
RESEND_FROM="NovaStar <comercial@tudominio.com>"
RESEND_SALES_INBOX="ventas@tudominio.com"   # opcional: copia interna del equipo
```

3. Reinicia `npm run dev`.

Notas:

- `RESEND_FROM` debe usar un **dominio verificado** en Resend. Para pruebas
  rápidas sirve `onboarding@resend.dev`, pero solo entrega correos a la
  dirección con la que te registraste en Resend.
- **Si `RESEND_API_KEY` está vacía el sitio sigue funcionando**: el lead se
  guarda igual y queda marcado con `emailSent = false`, visible en el dashboard.

---

## Cómo funciona el flujo de un lead

1. El visitante llena el formulario (nombre, correo, teléfono, empresa opcional,
   producto de interés y un mensaje opcional).
2. `POST /api/leads` valida los datos con Zod, aplica límite de peticiones por IP
   y descarta bots con un campo trampa.
3. **Primero se guarda el lead en PostgreSQL.**
4. **Después** se envía el correo de agradecimiento con Resend, que saluda al
   interesado por su nombre y menciona el producto solicitado.
5. Si el correo sale bien se marca `emailSent = true` y se guarda el id del
   mensaje. Si falla, el lead ya quedó registrado y el dashboard lo muestra con
   el aviso "correo no enviado".
6. Opcionalmente se envía un aviso interno al equipo comercial.

El administrador ve todo en **/dashboard/leads**: búsqueda, filtros por estado y
producto, cambio de estado, ficha de detalle, atajos de correo/WhatsApp y
exportación a CSV.

---

## Estructura

```
prisma/
  schema.prisma          # modelos User, Lead y LoginAttempt
  seed.ts                # crea el administrador (leads de ejemplo opcionales)
src/
  actions/auth.ts        # server actions de login y logout
  app/
    page.tsx             # landing
    contacto/            # ventana de contacto
    productos/[slug]/    # ficha técnica de cada producto
    login/               # acceso de administradores
    dashboard/
      page.tsx           # resumen con métricas
      leads/page.tsx     # ventana de leads
    api/
      auth/[...nextauth] # Auth.js
      leads/             # POST público, GET admin, PATCH y DELETE por id
  auth.ts / auth.config.ts
  components/
    site/                # navbar, hero, catálogo, formulario, footer…
    auth/                # formulario de login
    dashboard/           # sidebar y tabla de leads
  data/products.ts       # catálogo y fichas técnicas (fuente única)
  emails/                # plantilla del correo de agradecimiento
  lib/                   # prisma, mail, validaciones, rate limit
  store/                 # estado global con Zustand
  proxy.ts               # protege /dashboard (antes middleware.ts)
  lib/login-throttle.ts  # bloqueo por intentos fallidos de login
```

### Editar el catálogo

Todo el contenido de productos vive en **`src/data/products.ts`**. Agregar un
producto ahí lo hace aparecer automáticamente en la landing, en el selector del
formulario, en el footer y en los filtros del dashboard.

---

## Despliegue en Vercel

Guía paso a paso: **[`DEPLOY.md`](./DEPLOY.md)**.

Resumen: el plan Hobby de Vercel no incluye base de datos, así que hay que
contratar un Postgres aparte (Neon tiene capa gratuita). `npm run build` ya
corre `prisma migrate deploy`, así que el esquema se aplica solo en el primer
despliegue.

---

## Seguridad

- **Contra fuerza bruta en el login**: 5 intentos fallidos por correo (20 por
  IP) y la cuenta queda bloqueada 15 minutos. El contador vive en Postgres
  (`login_attempts`), no en memoria, porque en Vercel cada petición puede caer
  en una instancia distinta y un contador en memoria no frena nada. Ajustable
  con `LOGIN_MAX_ATTEMPTS` y `LOGIN_LOCK_MINUTES`.
- El bloqueo se aplica dentro de `authorize()` en `src/auth.ts`, no solo en la
  server action, porque `/api/auth/callback/credentials` acepta POST directo
  sin pasar por el formulario.
- **Mismo mensaje de error** exista o no la cuenta, y comparación bcrypt
  igualmente costosa cuando el correo no existe, para que el tiempo de
  respuesta no delate qué correos son válidos.
- **Contraseñas** con bcrypt coste 12 (~250 ms por verificación).
- **Cabeceras** en `next.config.ts`: HSTS, `nosniff`, `X-Frame-Options: DENY`,
  `frame-ancestors 'none'`, `Referrer-Policy` y `Permissions-Policy`. El panel
  va además con `X-Robots-Tag: noindex` y `Cache-Control: no-store`.
- `/dashboard` está protegido dos veces: `src/proxy.ts` y el `auth()` del
  layout.
- **Ningún secreto en el repositorio**: `.gitignore` ignora todo `.env*` salvo
  `.env.example`, que solo lleva marcadores de posición.

---

## Despliegue manual (sin Vercel)

1. Apunta `DATABASE_URL` a tu Postgres de producción.
2. Define `AUTH_SECRET` (genera uno con `npx auth secret`), `NEXTAUTH_URL` y
   `NEXT_PUBLIC_SITE_URL` con el dominio real.
3. Configura las variables de Resend.
4. Ejecuta `npx prisma migrate deploy` y luego `npm run build && npm run start`.

> El limitador de peticiones es en memoria: si despliegas en varias instancias
> conviene moverlo a Redis o al rate limiting del proveedor.
