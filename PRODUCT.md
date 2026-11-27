# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Corredores:** personas que buscan una carrera popular en España y necesitan decidir cuándo y dónde correr (provincia, distancia, disciplina, fecha, inscripción).
- **Acompañantes:** personas que van a animar y necesitan saber dónde colocarse, a qué hora llegar y cómo seguir la carrera.

Ambos usuarios tienen igual peso en el producto.

## Product Purpose

Centralizar las pruebas deportivas populares de España en un calendario y directorio útil, rápido y indexable, para que cualquiera encuentre una carrera y pueda preparar su asistencia. El éxito es que el visitante encuentre carreras reales, filtre sin fricción y tenga información suficiente para inscribirse o animar.

## Positioning

Un directorio con muchas carreras bien normalizadas y fáciles de filtrar, con dos mecanismos que un agregador genérico no ofrece: la guía **Animar** para acompañantes y la transparencia de cobertura de datos. La utilidad y la velocidad van antes que la espectacularidad.

## Operating Context

- Importación diaria de carreras desde fuentes externas gratuitas, deduplicación y geocodificación.
- Propuestas públicas de carreras moderadas en el panel de administración antes de publicarse.
- Alertas por email de carreras nuevas, recordatorios, newsletter, exportación iCal y guía Animar.
- Interfaz bilingüe español/euskera (ES/EU).
- Despliegue continuo en Dokploy al hacer push a `main`.

## Capabilities and Constraints

- Multi-disciplina: running/asfalto, trail, media maratón, maratón, marcha, orientación, ciclismo, triatlón, natación e híbridos (HYROX/OCR).
- Búsqueda por provincia, comunidad autónoma, tipo, distancia, texto libre y cercanía geográfica.
- Las propuestas con `pendingReview: true` deben quedar fuera de **todas** las consultas y páginas públicas.
- El nombre visible de una provincia y su valor en la base de datos no siempre coinciden: los filtros usan valores canónicos de la BD, nunca el nombre visible.
- Stack existente: Next.js 16 (App Router), React 19, Tailwind CSS 4, Prisma 7 con PostgreSQL, NextAuth 5.
- El producto live/B2B para organizadores (eventos, tracking, checkpoints) está aparcado: no entra en este rediseño.
- Dominio definitivo: decisión abierta; se cambiará más adelante.
- Alcance de esta ronda: ampliar/mejorar la cobertura de datos **y** rediseñar cómo se muestran las carreras.

## Brand Commitments

- Nombre y marca: **RunHub**. No recuperar la marca anterior «JavipaurRun».
- Identidad visual actual: logo de corredor cruzando la cinta de meta en `src/components/Logo.tsx`.
- Voz: clara, directa y sin jerga interna en textos públicos y metadatos.
- Idiomas: español y euskera.

## Evidence on Hand

- Catálogo en producción: ~2.500 carreras, ~420 próximas, 36 provincias, 5 fuentes activas.
- Fuentes con carreras: Buscametas, Lasterketak.eus, RockTheSport, CarrerasPopulares, Sportmaniacs.
- Cobertura aproximada de las carreras próximas: ciudad 99%, enlace de inscripción 100%, cartel 90%, distancia 36%, coordenadas 31%, hora de salida 23%, precio 0%.
- Código de referencia: `src/app/page.tsx`, `src/app/calendario/`, `src/lib/race-filters.ts`, `src/lib/data-quality.ts`, `src/lib/scraping.ts`.
- No hay testimonios, casos de estudio ni métricas de conversión reales: no inventarlos.

## Product Principles

1. **Utilidad y velocidad primero:** filtros sin fricción, cargas rápidas y SEO como base del directorio.
2. **Datos normalizados y verificables:** deduplicar, canonicalizar y no publicar lo que no está revisado.
3. **Transparencia de cobertura:** mostrar lo que se sabe y lo que falta sin ocultar la calidad desigual.
4. **Dos usuarios, un mismo producto:** corredor y acompañante comparten protagonismo.
5. **Cambios pequeños y comprobables:** conservar lo que funciona y verificar lint/build/tests antes de entregar.

## Accessibility & Inclusion

- Contenido público disponible en español y euskera.
