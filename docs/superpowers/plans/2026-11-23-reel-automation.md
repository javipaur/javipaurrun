# Plan: flujo automatizado de Reels para RunHub

## Contexto

RunHub ya tiene cron, Prisma, admin, Resend y datos de carreras. Se necesita un flujo que genere un Reel diario con la gramática de `@midu.run` / `@misteriodeportivo`, lo deje listo para revisión con guion, fuente y vídeo, y publique en Instagram solo tras el OK del administrador. Sin credenciales de Instagram ni almacenamiento REMOTO configuradas, el flujo debe degradar con claridad: genera y renderiza, pero no publica.

## Decisiones fijadas

- El OK publica al instante.
- El cron avisa por email; no publica.
- Plantilla visual determinista con HyperFrames + GSAP local.
- Vídeo 1080x1920, 30 fps, 25-30 s, sin voz sintetizada en fase 1: el guion incluye locución sugerida y los subtítulos van quemados.
- Almacenamiento: `REEL_UPLOAD_URL` (PUT firmada opcional) o directorio local `REEL_STORAGE_DIR` con URL pública `REEL_PUBLIC_BASE_URL`.
- Sin modelo de IA de vídeo: los textos los genera la plantilla.

## Tareas

### 1. Modelo de datos y tests base
- Añadir `ReelDraftStatus` y `ReelDraft` a Prisma.
- Añadir `npm run test:reels` y `scripts/test-reels.mts`.
- Verificar: `npx prisma generate` y `npm run test:reels`.

### 2. Ideación y scoring
- `src/lib/reels/ideas.ts`: banco curado de historias/mitos + carreras próximas de Prisma, scoring determinista.
- Tests: fuente obligatoria, penaliza duplicados, prioriza frescura.
- Verificar: `npm run test:reels`.

### 3. Guion y validación
- `src/lib/reels/script.ts`: plantillas A (historia) y B (mito), 5 beats, caption, hashtags.
- Tests: gancho ≤10 palabras, 5 beats, duración 15-35 s, fuente obligatoria en historia, slug duplicado rechazado.
- Verificar: `npm run test:reels`.

### 4. Render y almacenamiento
- `src/lib/reels/render.ts`: HTML determinista + llamada a HyperFrames con ffmpeg/ffprobe estáticos.
- `src/lib/reels/storage.ts`: guardado local o PUT a `REEL_UPLOAD_URL`.
- Tests: HTML escapado, contiene beats y etiquetas 9:16; storage local escribe fichero.
- Smoke: render real 2 s en temporal.
- Verificar: `npm run test:reels` y smoke de render.

### 5. Publicación y cron
- `src/lib/reels/instagram.ts`: cupo, contenedor REELS, polling, `media_publish`, métricas.
- `src/app/api/cron/reel-drafts/route.ts`: genera, valida, renderiza, guarda y avisa por Resend.
- `src/app/api/cron/reel-metrics/route.ts`: recoge métricas a 24 h/72 h.
- Tests: parseo de respuestas y error sin credenciales.
- Verificar: `npm run test:reels`, `npm run lint`, `npm run build`.

### 6. Pantalla de revisión
- `/admin/reels` con reproductor, desglose de historia, guion/caption exactos, fuente y botones Publicar / Regenerar / Descartar.
- Endpoints `/api/reels`, `/api/reels/[id]`, `/api/reels/[id]/publish|regenerate|discard`.
- Enlace en el menú de admin.
- Verificar: `npm run lint`, `npm run build`, `git diff --check`.

## Criterios de aceptación

- El cron crea un borrador al día, con idempotencia por slug/fecha.
- Ningún borrador sin fuente llega a la pantalla.
- La pantalla muestra exactamente qué se publicará.
- Publicar sin credenciales devuelve un error accionable y no marca el borrador como publicado.
- `npm run test:reels`, `npm run lint` y `npm run build` pasan.
