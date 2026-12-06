# Listas de regalos 🎁

App para que cada integrante de la familia tenga **su propia lista de regalos** con un
link para compartir. Cada regalo guarda nombre, link del producto, precio, nota y una
**imagen de referencia que se extrae sola del link**.

Vite + React + TypeScript + Tailwind v4 + shadcn/ui + Supabase.

---

## Requisitos

- Node.js 20 o superior (probado en Node 24)
- pnpm 10 o superior (`npm i -g pnpm` si no lo tenés)

## Puesta en marcha

```bash
pnpm install
pnpm dev
```

Queda en `http://localhost:5173` y, por red local, en `http://<tu-ip>:5173`
(el script ya usa `--host`, así que la familia puede entrar desde el celular).

La app arranca **sin configurar nada**: en ese caso guarda los datos en el
`localStorage` del navegador (ideal para probar). El badge de la portada indica en qué
modo estás: `Modo local (localStorage)` o `Conectado a Supabase`.

---

## Modo Supabase (datos compartidos de verdad)

Con Supabase, todos los que abran el link ven la misma lista.

### 1. Crear el proyecto

En [supabase.com](https://supabase.com) → **New project**. Cuando termine, abrí
**SQL Editor → New query**.

### 2. Crear las tablas

Pegá y ejecutá el contenido de [`supabase/schema.sql`](supabase/schema.sql).
Crea las tablas `members` y `gifts`, el índice y las políticas de RLS.

Opcional: después podés correr [`supabase/seed.sql`](supabase/seed.sql) para dejar un
integrante de ejemplo con dos regalos.

### 3. Copiar las claves

**Project Settings → API**:

| Clave | Dónde va |
| --- | --- |
| Project URL | `VITE_SUPABASE_URL` |
| `anon` `public` key | `VITE_SUPABASE_ANON_KEY` |

No necesitás la `service_role` key: nunca debe ir en el front.

### 4. Pegarlas en `.env.local`

```env
VITE_SUPABASE_URL=https://tuproyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

**Reiniciá el dev server** (`Ctrl+C` y `pnpm dev`): Vite lee el `.env` al arrancar.

Cuando las variables estén puestas, la app cambia sola a Supabase. La misma clave
`anon` funciona para todos los dispositivos: por eso el esquema deja las políticas de
RLS abiertas (tablas `members` y `gifts`) para que la familia pueda leer y editar.

---

## Imagen de referencia automática

Al pegar el link de un producto, la app lo analiza y llena sola la imagen (y de paso
el título y el precio si la tienda los publica). Tiene dos niveles:

1. **Extractor propio** (`vite-plugin-og-image.ts`, middleware de Vite en
   `/api/og-image`): descarga la página sin CORS y busca, en este orden,
   `og:image` → `twitter:image` → `<link rel="image_src">` → imagen del JSON-LD →
   `data-a-dynamic-image` / `landingImage` (así funciona en Amazon). El precio sale del
   JSON-LD (`offers.price`) o de `<span class="a-offscreen">`.
2. **Captura de la página**: si la tienda bloquea bots o no publica esos datos, se usa
   una captura renderizada (`image.thum.io`) como imagen de referencia.

Siempre podés **corregir o pegar la imagen a mano** en el mismo formulario.

> El extractor vive en el dev server. Si más adelante publicás la app como sitio
> estático, ese paso deja de estar disponible y solo queda la captura de página;
> para el extractor completo hace falta un backend (ver *Seguridad*).

---

## Uso

- **`/`** → todos los integrantes. Agregás, editás o borrás integrantes y sus regalos.
- **`/lista/:slug`** → la lista de un integrante (este es el link que compartís).
  Cada integrante tiene su propio link: `/lista/josue`, `/lista/mama`, etc.
- El **link se genera solo** a partir del nombre, pero lo podés editar a mano.
- El botón **Copiar link** te da la URL lista para mandar por WhatsApp.
- Con más de un regalo aparecen las flechas ↑ ↓ para reordenar la lista.

### PIN de edición (opcional)

```env
VITE_ADMIN_PIN=1234
```

Si lo definís, hay que escribir ese PIN antes de agregar o modificar algo.

---

## Seguridad (leelo antes de compartir con más gente)

- El `VITE_ADMIN_PIN` es una **protección de interfaz**: vive en el bundle del navegador.
  Evita que un familiar sin querer borre algo, pero **no es seguridad real** — cualquiera
  con herramientas de developer puede saltárselo.
- Con el esquema por defecto de Supabase, la `anon` key puede leer y escribir en
  `members` y `gifts`. Es lo adecuado para una lista familiar, no para datos sensibles.
- Para seguridad de verdad hace falta un paso más: mover las escrituras a un backend
  (Supabase Edge Function o un servidor Node) que use la `service_role` key, y dejar
  la `anon` key solo para lectura. Si querés, lo armamos en una segunda etapa.

---

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo (con acceso por red local) |
| `pnpm build` | Build de producción (`tsc -b` + `vite build`) |
| `pnpm preview` | Sirve el build de producción |
| `pnpm typecheck` | Solo chequeo de tipos |
| `pnpm lint` | oxlint |

## Estructura

```
src/
  lib/
    db.ts        capa de datos: Supabase o localStorage con la misma interfaz
    supabase.ts  cliente de Supabase + detección de configuración
    og.ts        extracción de imagen/título/precio desde el link
    slug.ts      slugs y normalización de URLs
    format.ts    formato de precio e iniciales
  components/    dialogs, cards y provider del PIN
  pages/
    home.tsx        /            listado de integrantes
    member-list.tsx /lista/:slug lista pública de un integrante
vite-plugin-og-image.ts   middleware que extrae los datos del link
supabase/
  schema.sql      tablas + políticas RLS
  seed.sql        datos de ejemplo
```
