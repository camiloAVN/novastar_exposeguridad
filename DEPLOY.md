# Despliegue en Vercel (plan Hobby)

Guía completa, de repositorio vacío a sitio funcionando. Pensada para el uso
concreto de este proyecto: **una feria de 3 días** con el formulario de leads y
el panel de administración.

---

## 0. Antes de empezar: qué NO se sube al repositorio

Ya está resuelto en el código, pero conviene saber por qué:

| Archivo | ¿Se sube? | Motivo |
| --- | --- | --- |
| `.env` | **No** | `.gitignore` ignora todo `.env*` |
| `.env.example` | Sí | Solo marcadores de posición, ningún valor real |
| `src/generated/prisma` | No | Se regenera en cada build |
| `.claude/settings.local.json` | No | Configuración de la máquina local |

Comprobación antes del primer `git push`:

```bash
git init
git add -A
git status --short          # revisa que NO aparezca .env
git ls-files | grep -i env  # debe listar solo .env.example
```

Si `.env` aparece ahí, **no hagas el push**: revisa el `.gitignore` primero.

> Si alguna vez subiste un `.env` por error, no basta con borrarlo en un commit
> nuevo: queda en el historial. Hay que rotar los secretos (generar un
> `AUTH_SECRET` nuevo, una API key de Resend nueva y cambiar la contraseña de la
> base de datos).

---

## 1. Base de datos — Prisma Postgres (la que usa este proyecto)

Se crea desde el propio Vercel: pestaña **Storage → Create Database → Prisma
Postgres**. Queda vinculada al proyecto y Vercel **inyecta solas** estas tres
variables, que son la misma cadena de conexión repetida:

- `DATABASE_URL`
- `POSTGRES_URL`
- `PRISMA_DATABASE_URL`

Es una conexión TCP normal (`postgres://…@db.prisma.io:5432/postgres?sslmode=require`),
así que el adaptador `PrismaPg` del proyecto funciona sin cambiar una línea.

**`DIRECT_URL` se deja vacía.** Prisma Postgres hace el pooling de su lado y no
expone dos endpoints distintos, así que no hay la separación pooled/directa que
sí requieren otros proveedores. `prisma.config.ts` cae a `DATABASE_URL` cuando
`DIRECT_URL` está vacía.

> **Si en cambio usas Neon o Supabase**, ahí sí necesitas dos cadenas:
> `DATABASE_URL` con la **pooled** (dice `-pooler` en el host) y `DIRECT_URL`
> con la **directa**. El pooler en modo transacción no soporta lo que
> `prisma migrate` necesita (sentencias preparadas, bloqueos de sesión), así
> que las migraciones tienen que ir por la conexión directa.

### Aplicar el esquema

Con las llaves pegadas en el `.env` local, desde la carpeta del proyecto:

```bash
npx prisma migrate deploy   # crea las tablas
npm run db:admin            # crea el usuario administrador
```

`migrate deploy` solo aplica las migraciones pendientes: nunca borra datos, así
que es seguro repetirlo. Para comprobar antes qué falta por aplicar:
`npx prisma migrate status`.

> **Antes de correr `db:admin` contra producción**, asegúrate de que
> `SEED_DEMO_LEADS` esté vacío en el `.env`. Si vale `true` te mete 3 leads
> falsos en la base real.

---

## 2. Subir el código a GitHub

```bash
git init
git add -A
git commit -m "NovaStar: landing, leads y panel"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/novastar.git
git push -u origin main
```

Repositorio **privado** si es posible.

---

## 3. Importar el proyecto en Vercel

1. [vercel.com/new](https://vercel.com/new) → importa el repositorio.
2. Framework: **Next.js** (se detecta solo).
3. **No toques** los comandos de build: Vercel usa `npm run build`, que hace
   `prisma generate && next build`. **El build no toca la base de datos**: las
   migraciones se aplican aparte (paso 1), así un problema de conexión nunca
   tumba un despliegue.
4. Antes de darle *Deploy*, carga las variables de entorno (siguiente paso).

---

## 4. Variables de entorno en Vercel

*Settings → Environment Variables*. Marca las tres casillas
(Production, Preview, Development) salvo donde se indique.

### Obligatorias

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | **Ya está**: la inyecta Prisma Postgres al vincular la base |
| `AUTH_SECRET` | Uno **nuevo**: `npx auth secret` (o el comando de abajo) |
| `AUTH_TRUST_HOST` | `true` |
| `NEXT_PUBLIC_SITE_URL` | La URL final, p. ej. `https://novastar.vercel.app` |

Con Prisma Postgres vinculada desde *Storage*, la única variable de base de
datos ya viene puesta: solo hay que añadir las tres de abajo a mano.

Generar un `AUTH_SECRET` en Windows/PowerShell:

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

> **No copies el `AUTH_SECRET` de desarrollo.** Es la llave con la que se firman
> las sesiones: quien la tenga puede fabricarse una cookie de administrador.

> **No definas `NEXTAUTH_URL` en Vercel.** Auth.js v5 detecta el dominio solo, y
> un valor equivocado rompe el login con un bucle de redirecciones.

### Correo (opcional, pero recomendado para la feria)

| Variable | Valor |
| --- | --- |
| `RESEND_API_KEY` | API key de [resend.com](https://resend.com) |
| `RESEND_FROM` | `NovaStar <comercial@tudominio.com>` (dominio verificado) |
| `RESEND_SALES_INBOX` | Correo del equipo comercial (copia interna) |

Si `RESEND_API_KEY` queda vacía el sitio funciona igual: el lead se guarda y
queda marcado como "correo no enviado" en el panel.

> `onboarding@resend.dev` **solo entrega correos a la dirección con la que te
> registraste en Resend**. Para la feria hay que verificar un dominio propio, o
> los visitantes no reciben nada.

### Ajustes finos (opcionales, tienen valores por defecto)

| Variable | Por defecto | Qué hace |
| --- | --- | --- |
| `LOGIN_MAX_ATTEMPTS` | `5` | Intentos fallidos antes de bloquear |
| `LOGIN_LOCK_MINUTES` | `15` | Duración del bloqueo |
| `LEAD_RATE_LIMIT` | `30` | Envíos del formulario por IP |
| `LEAD_RATE_WINDOW_MINUTES` | `10` | Ventana de ese límite |

### Las que **no** van en Vercel

`SEED_ADMIN_*` y `SEED_DEMO_LEADS` solo se usan al correr el seed desde tu
máquina (paso 6). No hacen falta en Vercel.

---

## 5. Primer despliegue

Dale a **Deploy**. El build solo genera el cliente de Prisma y compila Next:
no se conecta a la base, así que no puede fallar por eso.

**Pero la app sí necesita la base en tiempo de ejecución.** Si `DATABASE_URL`
no está entre las variables del proyecto, el sitio compila y la portada se ve,
pero el formulario de contacto y el panel fallan al primer uso. Compruébalo en
*Settings → Environment Variables* antes de dar por bueno el despliegue.

El código acepta la cadena bajo cualquiera de estos nombres —`DIRECT_URL`,
`DATABASE_URL`, `POSTGRES_URL` o `PRISMA_DATABASE_URL`— porque cada proveedor
inyecta el suyo (ver `src/lib/db-url.ts`).

---

## 6. Crear el administrador

Las tablas ya existen, pero **no hay ningún usuario**: sin este paso el login no
deja entrar a nadie. El seed se corre desde tu máquina apuntando a la base de
producción.

Si tu `.env` local ya apunta a la base de producción (es el caso al pegar las
llaves de Prisma Postgres), basta con:

```bash
npm run db:admin
```

Si prefieres no mezclar producción con tu `.env` de desarrollo, usa un archivo
aparte (`.env.prod` está gitignoreado):

```env
DATABASE_URL="la-cadena-de-produccion"
SEED_ADMIN_NAME="Administrador NovaStar"
SEED_ADMIN_EMAIL="novastarcolombia@gmail.com"
SEED_ADMIN_PASSWORD="la-contraseña-real"
SEED_DEMO_LEADS=""
```

```bash
npx dotenv -e .env.prod -- npm run db:admin
rm .env.prod    # bórralo al terminar
```

Verás `✔ Administrador listo: novastarcolombia@gmail.com`. La contraseña no se
imprime a propósito.

Para cambiar la contraseña más adelante: repite el proceso con otro valor en
`SEED_ADMIN_PASSWORD` (hace *upsert* sobre el mismo correo).

> **Aviso sobre el `.env` local.** Mientras `DATABASE_URL` apunte a producción,
> `npm run dev` y `npm run db:studio` trabajan **sobre los datos reales**. Para
> volver a la base local de Docker, restaura:
> `DATABASE_URL="postgresql://novastar:novastar@localhost:5434/novastar?schema=public"`

---

## 7. Comprobaciones después del despliegue

```bash
SITIO="https://tu-proyecto.vercel.app"

# 1. La home responde
curl -s -o /dev/null -w "%{http_code}\n" $SITIO                  # 200

# 2. El panel NO es accesible sin sesión
curl -s -o /dev/null -w "%{http_code}\n" $SITIO/dashboard/leads  # 307 -> /login

# 3. La API de leads no expone datos sin sesión
curl -s $SITIO/api/leads                                         # 401

# 4. Cabeceras de seguridad
curl -sI $SITIO | grep -i "strict-transport\|x-frame\|nosniff"

# 5. El panel no se indexa
curl -s $SITIO/robots.txt
```

Y a mano, en el navegador:

- [ ] Entrar al panel con el correo y la contraseña del administrador.
- [ ] Fallar la contraseña 5 veces seguidas → debe salir
      *"Demasiados intentos fallidos. Vuelve a intentarlo en 15 minutos."*
- [ ] Enviar el formulario de `/contacto` y ver el lead en `/dashboard/leads`.
- [ ] Confirmar que llega el correo de agradecimiento.
- [ ] Abrir el sitio desde un celular con datos móviles (no el WiFi de la
      oficina): así se prueba la ruta real que usarán los visitantes.

---

## 8. Antes de la feria

- [ ] **Dominio y QR.** Si vas a imprimir un QR, decide la URL definitiva
      *antes*. Un QR impreso no se puede cambiar. Si es dominio propio,
      configúralo en Vercel y actualiza `NEXT_PUBLIC_SITE_URL` (requiere un
      redespliegue: se hornea en el build).
- [ ] **Correo verificado en Resend** con dominio propio.
- [ ] **Borrar los leads de prueba** desde el panel antes del día 1.
- [ ] **Exportar a CSV** al final de cada día desde `/dashboard/leads`. Es la
      copia de seguridad de los datos de la feria; no dependas solo de la capa
      gratuita de Neon.
- [ ] **No compartir la cuenta de administrador** por WhatsApp ni pegarla en un
      chat de grupo.

### Los catálogos PDF (ya comprimidos)

Los dos catálogos pesaban 21 MB entre ambos. Se recomprimieron **solo las
imágenes** (reescaladas a 1200 px de lado mayor y JPEG calidad 72), sin tocar
texto, páginas, fuentes ni maquetación:

| Archivo | Antes | Ahora |
| --- | --- | --- |
| `catalogo-light-magic-systems.pdf` | 15,2 MB | 8,9 MB |
| `catalogo-novastar.pdf` | 5,8 MB | 4,6 MB |
| **Total** | **21,0 MB** | **13,5 MB** (−36%) |

No se puede bajar mucho más sin que se note: el resto de las imágenes ya
estaban comprimidas al límite (se comprobó que reencodearlas no ganaba nada) y
lo que queda son fuentes y contenido vectorial.

Cada descarga consume ancho de banda del plan Hobby (100 GB/mes):

| Descargas del PDF grande (8,9 MB) | Consumo |
| --- | --- |
| 500 | 4,5 GB |
| 2.000 | 18 GB |
| 11.000 | ~100 GB — límite del plan |

Con el volumen esperado en la feria no se acerca al tope.

> Si hay que rehacerlo, el script está en el historial de la sesión; usa
> `pikepdf` + `Pillow` y sustituye cada XObject de tipo `/Image` recorriendo
> **todos** los objetos del PDF (no solo los de `/Resources` de cada página:
> muchas imágenes viven anidadas dentro de Form XObjects).

---

## Problemas frecuentes

**`Error: Connection url is empty` durante el build.**
Ya no debería pasar: el build no se conecta a la base. Si lo ves, es que el
`build` de `package.json` volvió a incluir `prisma migrate deploy`. Déjalo en
`prisma generate && next build` y aplica las migraciones con
`npm run db:deploy`.

**El sitio compila pero el formulario y el panel dan error 500.**
Falta la cadena de conexión en las variables del proyecto en Vercel. Se acepta
como `DATABASE_URL`, `POSTGRES_URL`, `PRISMA_DATABASE_URL` o `DIRECT_URL`; si
creaste la base desde *Storage*, comprueba que esté **vinculada a este
proyecto** y marcada para el entorno que despliegas.

**El login redirige en bucle o da error de `UntrustedHost`.**
Falta `AUTH_TRUST_HOST=true`, o definiste `NEXTAUTH_URL` con un valor que no
coincide con el dominio. Bórrala.

**Entra al login pero dice "Correo o contraseña incorrectos" con datos buenos.**
No corriste el paso 6, o lo corriste contra la base local en vez de la de
producción.

**"Demasiados intentos fallidos" y no era yo.**
El bloqueo es por correo y por IP y dura 15 minutos. Se puede levantar a mano
borrando la fila correspondiente en la tabla `login_attempts`.

**Los correos no llegan.**
`RESEND_FROM` usa un dominio no verificado, o sigue en `onboarding@resend.dev`
(que solo escribe a tu propia dirección). Los leads igual quedan guardados: el
panel los marca con "correo no enviado".

**Error de conexiones agotadas en Postgres.**
`DATABASE_URL` apunta a la cadena directa en vez de la pooled. Cámbiala por la
que dice `-pooler`.
