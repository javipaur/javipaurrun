# RunHub

Director y calendario de pruebas deportivas populares en toda España: running y asfalto, trail, media maratón y maratón, marchas, orientación, ciclismo, triatlón, natación e híbridos (HYROX/OCR). Permite buscar por **provincia**, **distancia** y **disciplina**, y consultar un calendario actualizado cada día.

## Stack

- Next.js 16 (App Router) + React 19
- Prisma 7 + PostgreSQL (via driver adapter pg/libsql)
- Tailwind CSS 4
- NextAuth 5
- Scraping automático con Cheerio

## Funcionalidades

- **Calendario filtrable** (`/calendario`) por tipo, provincia, comunidad autónoma, distancia y búsqueda libre.
- **Directorio por provincia** (`/carreras/[provincia]`) con páginas para las 50 provincias españolas.
- **Directorio por ciudad** (`/carreras/ciudad/[ciudad]`).
- **Detalle de carrera** (`/carrera/[slug]`) con mapa, tiempo, reviews, comparador, recordatorios y guía **Animar** para acompañantes (puntos de ánimo, ETAs por ritmo y checkpoints).
- Panel **admin** para gestionar carreras, resultados, blog, suscriptores y el scraping.
- **Live tracking** (en desarrollo): eventos, corredores, checkpoints y mapa en tiempo real para organizadores.

## Scraping de carreras

El proyecto importa carreras automáticamente desde varias fuentes gratuitas:

| Fuente | Cobertura |
|--------|-----------|
| Sportmaniacs | Nacional (~3000 carreras de running), incluye provincia, ciudad y coordenadas |
| RockTheSport | Nacional (~350 carreras de trail/running) |
| Buscametas | Calendario nacional |
| Lasterketak.eus | País Vasco / norte |
| CarrerasPopulares | Calendario nacional (API pública) |

Todas las carreras se deduplican (por URL o nombre+fecha) y se **actualizan** en cada ejecución: si una carrera cambia de fecha, distancia o precio, se refresca en lugar de crear un duplicado. Las provincias se normalizan a un vocabulario canónico de 50 provincias.

### Refresco diario (cron)

Configura un cron gratuito (recomendado: [cron-job.org](https://cron-job.org)) para llamar una vez al día:

```
GET {TU_URL}/api/cron/scrape?key={CRON_SECRET}
```

Este endpoint ejecuta todos los scrapers completos y a continuación la geocodificación de las carreras que aún no tienen coordenadas.

También existe un endpoint de recordatorios de carreras próximas:

```
GET {TU_URL}/api/cron/reminders
```

(autenticado con `Authorization: Bearer {CRON_SECRET}`).

Y un endpoint que envía el digest de carreras nuevas a las alertas activas:

```
GET {TU_URL}/api/cron/alerts
```

(misma autenticación `Authorization: Bearer {CRON_SECRET}`). Revisa carreras creadas en las
últimas 48 h y envía un email a cada suscriptor cuya alerta (`provincia`, `comunidad`, `tipo`,
rango de distancia) coincide con alguna de ellas.

### Reels automáticos

El flujo de Reels genera un borrador diario, lo renderiza a MP4 9:16 y avisa por email. No publica
por sí solo: revisas el vídeo, la historia, la fuente y el caption en `/admin/reels`, y el botón
**Publicar** envía el Reel a Instagram al instante.

```
GET {TU_URL}/api/cron/reel-drafts?key={CRON_SECRET}
GET {TU_URL}/api/cron/reel-metrics?key={CRON_SECRET}
```

El primero crea y renderiza el borrador; el segundo recoge alcance, guardados y compartidos a las
24 h. Para que la publicación funcione hacen falta `INSTAGRAM_ACCESS_TOKEN` e
`INSTAGRAM_USER_ID` de una cuenta Business/Creator vinculada a Facebook, además de una URL HTTPS
pública para los MP4 (`REEL_PUBLIC_BASE_URL` o `REEL_UPLOAD_URL`). Sin esas variables el flujo
sigue generando y mostrando el borrador, pero Publicar devuelve un error accionable.

### Exportar a calendario (iCal)

Desde el calendario se puede descargar un `.ics` con las carreras que se están viendo:

```
GET {TU_URL}/api/calendario/export?tipo=TRAIL&provincia=Araba
```

Respuesta `text/calendar` con máximo 500 eventos, respetando los filtros del calendario.

### Alta manual de carreras

- Página pública: `/enviar-carrera`
- Endpoint: `POST /api/races/submit` (rate limit 5/hora por IP)
- Las propuestas se guardan con `source: "manual"` y `pendingReview: true`.
- No aparecen en el calendario hasta aprobarse en `/admin/races/pending`.

### Alertas de carreras nuevas

- Endpoint: `POST /api/alerts` (crear/actualizar), `DELETE /api/alerts?email=...` (desactivar),
  `GET /api/alerts?email=...` (consultar).
- El digest se envía con el cron de alertas (ver arriba).

### Importación manual (sincronización inicial / puntual)

Si quieres poblar o refrescar la base de datos sin depender del cron, ejecuta el script desde el servidor que tenga acceso a la base de datos:

```bash
npm run import:races
```

o directamente:

```bash
npx tsx scripts/import-all.mts
```

Este script ejecuta todos los scrapers, imprime un resumen por fuente (encontradas/nuevas) y el total de carreras en BD. La deduplicación por URL o nombre+fecha evita duplicados y la actualización mantiene fechas, distancias y precios al día.

### Esquema y arranque en producción

El esquema se aplica con `scripts/apply-schema.sh`, no directamente con `prisma db push`. En una base de datos gestionada el usuario no puede crear la *shadow database*, así que el script intenta `db push` y, si falla, genera el SQL con `prisma migrate diff --script` y lo aplica con `db execute`. Es idempotente y no aborta el arranque si hay un error de esquema: deja el sitio en pie y lo registra en el log.

- `nixpacks.toml` ejecuta `apply-schema.sh` durante el build.
- `scripts/start.sh` vuelve a aplicarlo al arrancar y después:
  1. Arranca el gateway realtime (`services/realtime/gateway.mts`) si hay `REDIS_URL`.
  2. Arranca `next start`, que queda disponible de inmediato.
  3. Lanza la importación de carreras (`tsx scripts/import-all.mts`) **en segundo plano**.

El import no afecta a la disponibilidad: Next ya está sirviendo mientras se rellena la BD. Si el despliegue se reinicia, el import vuelve a ejecutarse; el cron diario se encarga del refresco continuo.

### Variables de entorno

Ver `.env.example`:

- `DATABASE_URL` — cadena de conexión a PostgreSQL (SQLite no funciona: el adapter es `PrismaPg`).
- `AUTH_SECRET` — secreto de NextAuth.
- `CRON_SECRET` — secreto para los endpoints de cron.
- `RESEND_API_KEY` — para envío de emails.
- `NEXT_PUBLIC_APP_URL` — URL pública de la aplicación.
- `REDIS_URL` — bus del live realtime (sin ella, el seguimiento en vivo queda parcial).
- `NEXT_PUBLIC_LIVE_URL` — URL del gateway realtime.
- `REEL_REVIEW_EMAIL` — email que recibe el aviso cuando hay un borrador listo.
- `REEL_STORAGE_DIR` / `REEL_PUBLIC_BASE_URL` — directorio y URL pública de los MP4 y portadas.
- `REEL_UPLOAD_URL` — opcional; PUT firmada con `{filename}` para subir a R2/S3 u otro storage.
- `INSTAGRAM_ACCESS_TOKEN` / `INSTAGRAM_USER_ID` — credenciales Graph API para publicar.

## Desarrollo

### PostgreSQL local con Docker

El proyecto usa PostgreSQL; SQLite no es compatible con el adaptador Prisma actual. Para levantar una base de datos aislada de desarrollo:

```powershell
npm run db:up
$env:DATABASE_URL = "postgresql://runhub:runhub_dev_only@localhost:5433/runhub?schema=public"
npm run db:push
npm run dev
```

La base escucha en el puerto `5433`, espera a estar saludable y conserva sus datos en el volumen Docker `runhub-postgres-data`. Las credenciales incluidas son solo para desarrollo local; no las uses en producción. Puedes revisar el estado con `docker compose ps` y apagar el contenedor con `npm run db:down` (esto conserva el volumen).

Para poblar la base con carreras procedentes de las fuentes configuradas en el importador, deja `DATABASE_URL` apuntando a Docker en esa misma terminal y ejecuta:

```powershell
npm run import:races
```

El importador ya sincroniza Sportmaniacs, RockTheSport, Buscametas, Lasterketak.eus y CarrerasPopulares. Los registros mantienen su fuente y URL; las propuestas manuales y datos de prueba no se mezclan con la importación.

```bash
npm install
```

## Producción

Despliegue con Nixpacks (`nixpacks.toml`) + `scripts/start.sh`. El dominio público se resuelve desde el host de la petición (`src/lib/site-url.ts`), no de una variable de entorno, para que un valor mal puesto no envenene sitemap, robots ni canonicals.
