# Fuentes para ampliar el calendario de carreras en España

## Resumen ejecutivo

La mejor forma de ampliar RunHub sin sacrificar la calidad es priorizar calendarios
de federaciones y páginas oficiales de organizadores, conservar la procedencia de
cada dato y usar los agregadores como fuentes de descubrimiento, no como autoridad
final.

Hallazgos que afectan al importador actual:

- **Buscametas:** el `robots.txt` excluye `/modulos/`, ruta que usa el scraper actual.
  No se debe seguir consultando ese endpoint. El sitemap público de eventos y las
  páginas individuales de `/evento/` sí son accesibles; podrían servir para diseñar
  una alternativa limitada y respetuosa, previa comprobación de sus condiciones.
- **Kronoak:** su `robots.txt` contiene `Disallow: /` y un `Crawl-delay: 300`.
  No automatizar peticiones; solicitar un feed, API o autorización.
- **FEDME:** el calendario oficial identifica los eventos de «Carreras por montaña»
  y ofrece enlaces iCal individuales. Es una fuente primaria útil para validar
  nombre, fecha y disciplina, pero el iCal observado no aporta distancia ni provincia.
- **RFEA:** su calendario oficial ofrece descargas PDF y Excel. Es el candidato
  prioritario para ampliar atletismo federado, pero falta verificar el formato y
  parámetros del Excel antes de programar la integración.

## Fuentes evaluadas

### FEDME — Federación Española de Deportes de Montaña y Escalada

- Calendario: <https://fedme.es/calendario/>
- Calendario de carreras por montaña: <https://fedme.es/calendario-de-carreras-por-montana-2027/>
- Política de rastreo: <https://fedme.es/robots.txt>
- Ejemplo de iCal enlazado desde el calendario: <https://fedme.es/?fcal=ics&id=84c4382d0e36>

El calendario oficial separa los eventos por disciplina y muestra «Carreras por
montaña». Cada evento ofrece «Añadir a mi calendario» con un iCal que incluye
`SUMMARY`, `DTSTART`, `DTEND` y `CATEGORIES`. En el ejemplo verificado, la categoría
es «Carreras por montaña». El endpoint general
`https://fedme.es/eventos/?ical=1` no devolvió contenido utilizable en esta
comprobación; no conviene tratarlo como un feed operativo sin volver a verificarlo.

**Uso recomendado:** importar únicamente eventos de carreras por montaña desde el
calendario público y usar su iCal para validar título y fechas. No completar
distancia, ciudad o provincia por inferencia si la fuente no los proporciona.
Enlazar a la ficha FEDME y, si falta información operativa, a la web del organizador.

**Estado:** fuente oficial validada; integración automática pendiente de resolver
la extracción estable del calendario y la ubicación de cada prueba.

### RFEA — Real Federación Española de Atletismo

- Calendario: <https://atletismorfea.es/calendario>
- Política de rastreo: <https://atletismorfea.es/robots.txt>
- Descarga PDF: <https://atletismorfea.es/ajax/calendario/pdf>
- Descarga Excel: <https://atletismorfea.es/ajax/calendario/excel>

La página oficial muestra filtros por temporada, fechas, tipo de campeonato,
área, disciplina y categorías, además de enlaces de descarga PDF y Excel. El
`robots.txt` no bloquea la ruta del calendario ni las descargas indicadas. Una
petición directa a las rutas de descarga sin parámetros devolvió un fragmento
AJAX con «Enero 1970» y «No hay resultados disponibles», no un archivo. Por tanto,
la descarga requiere reproducir primero los filtros/parámetros de la interfaz;
no se ha confirmado aún el formato ni las columnas del Excel.

**Uso recomendado:** investigar primero la descarga Excel oficial con filtros
acotados a España y a pruebas relevantes. Mantener el enlace al calendario y
registrar la temporada; no asumir que todo evento federativo es una carrera
abierta al público.

**Estado:** fuente oficial prioritaria; integración pendiente de inspeccionar el
archivo descargado y sus filtros.

### FETRI — Federación Española de Triatlón

- Calendario: <https://triatlon.org/competiciones/calendario/>
- Política de rastreo: <https://triatlon.org/robots.txt>

El calendario oficial permite descubrir competiciones de triatlón, pero durante
la comprobación redirigió a `live.triatlon.org/calendarbd/`, que mostró un error
de carga. El `robots.txt` del dominio principal no restringe el rastreo. No se
validó un feed ni una exportación descargable.

**Estado:** fuente oficial candidata, no lista para integrar hasta que la página o
un mecanismo de exportación estable devuelva datos verificables.

### Buscametas

- Política de rastreo: <https://www.buscametas.com/robots.txt>
- Sitemap público de eventos: <https://www.buscametas.com/bm_sitemaps/eventos_sitemap_bm.xml>
- Ejemplo de ficha pública: <https://www.buscametas.com/evento/1109577920/epic-gravel-ezcaray-2026/>

El scraper actual consulta
`https://www.buscametas.com/modulos/calendario/fuentes/get_eventos.php`, dentro
del prefijo `/modulos/` excluido por el `robots.txt`. Debe considerarse una ruta
no apta para el importador. No volver a consultar ese endpoint.

El sitemap sí enumera fichas públicas bajo `/evento/`. La ficha de ejemplo contiene
municipio y provincia, categorías, distancias, desnivel y un enlace a la web del
organizador. Esos datos hacen viable investigar una fuente alternativa basada en
fichas públicas, sin acceder al endpoint bloqueado.

**Uso recomendado:** antes de automatizar, revisar las condiciones del sitio y
validar una estrategia con pocas fichas enlazadas desde el sitemap, límite de
peticiones, caché y pausas entre solicitudes. Filtrar disciplinas ajenas a RunHub
(por ejemplo, ciclismo y natación) y enlazar siempre la ficha original. No recorrer
masivamente el sitemap sin dimensionar el volumen ni acordar límites.

**Estado:** candidato de descubrimiento y enriquecimiento; scraper actual debe
reemplazarse antes de volver a activar esta fuente.

### Kronoak

- Política de rastreo: <https://kronoak.com/robots.txt>

La política consultada indica `Disallow: /` y `Crawl-delay: 300`. No hay base para
automatizar la extracción del sitio. La recomendación es pedir al titular acceso
a un feed/API o permiso explícito para una integración.

**Estado:** no automatizar hasta recibir autorización o un mecanismo de acceso
oficial.

## Recomendación de calidad y procedencia

1. Priorizar fuentes oficiales de federaciones y páginas de organizadores para
   fechas, distancias, recorridos, inscripciones y cambios de última hora.
2. Usar agregadores para descubrir eventos y enlazar siempre a la ficha del evento
   o a su organizador, donde se pueda contrastar la información.
3. No sobrescribir un dato confirmado con un valor vacío, «Por determinar» o una
   inferencia de menor confianza.
4. Conservar la URL y la fuente que respaldan cada dato. El importador actual
   mantiene una sola `source` en la carrera; una futura fusión de fuentes debería
   guardar observaciones por fuente para no perder la procedencia ni permitir que
   una fuente secundaria degrade datos oficiales.
5. Antes de publicar una carrera nueva, validar al menos nombre, fecha, ubicación
   y disciplina; dejar en revisión lo que no pueda corroborarse.

## Siguiente orden de trabajo

1. Pausar Buscametas por su endpoint actual y Kronoak por su política de rastreo.
2. Verificar y parsear una descarga Excel del calendario RFEA; es la vía más
   prometedora para añadir atletismo federado con datos estructurados.
3. Diseñar una integración FEDME que use solo eventos etiquetados como carreras
   por montaña y mantenga los campos ausentes como desconocidos.
4. Reintentar FETRI cuando su calendario oficial devuelva datos o publique una
   exportación estable.
5. Evaluar las fichas públicas enlazadas por el sitemap de Buscametas como una
   alternativa de bajo volumen, respetando sus políticas y límites.
6. Hacer la primera importación en PostgreSQL local, comparar duplicados y
   procedencia, y revisar manualmente una muestra antes de publicar.
