---
name: RunHub — Bosque y lima
description: Directorio de carreras populares en España con verde bosque, acentos lima y tarjetas de fecha sobre papel claro.
colors:
  action: "#2d6545"
  action-light: "#daf18a"
  accent: "#c9e85c"
  primary-deep: "#214b33"
  warm: "#f1f6dc"
  warm-line: "#d3e2a8"
  forest: "#14271f"
  forest-line: "#34463b"
  chalk: "#f4f7f1"
  background: "#f4f7f1"
  surface: "#ffffff"
  surface-muted: "#edf2e9"
  border: "#d8e0d4"
  text-primary: "#17261e"
  text-secondary: "#405148"
  text-tertiary: "#68766d"
  success: "#166534"
  error: "#b91c1c"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontWeight: 800
    textTransform: "uppercase"
    lineHeight: 0.92
  title:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
  body:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
rounded:
  sm: "10px"
  md: "14px"
  lg: "22px"
  pill: "9999px"
---

# Design System: RunHub — Bosque y lima

## Overview

RunHub es un directorio rápido de carreras populares en España. La interfaz usa una identidad de bosque nocturno y lima eléctrica: titulares condensados, superficies claras de tono vegetal y un badge de fecha verde profundo. La prioridad es **encontrar carrera rápido**: fecha, nombre, lugar y estado de inscripción legibles de un vistazo.

Los datos ausentes se declaran («por confirmar», «Precio por confirmar»), nunca se inventan. Las propuestas pendientes de moderación nunca aparecen en superficies públicas.

**Key Characteristics:**
- Cabecera y pie verde bosque (`#14271F`) con una sola barra de navegación.
- Titulares `Barlow Condensed` 800 en mayúsculas; textos e interfaz en `Inter`.
- Badge de fecha `56×56`: día grande + mes condensado sobre verde bosque.
- Lima (`#C9E85C`) para acciones principales; texto y enlaces usan verde profundo para mantener contraste sobre papel.
- Talón perforado para acompañantes como pieza reconocible de la guía Animar.

## Colors

- **Bosque** (`#14271F`): cabecera, pie, hero, ficha de carrera y badge de fecha; línea interna `#34463B`.
- **Chalk** (`#F4F7F1`): texto sobre bosque y fondo global.
- **Lima** (`#C9E85C`): botón principal, pestaña de inscripción y foco; los botones usan tinta bosque para máximo contraste.
- **Verde de acción** (`#2D6545`): enlaces y texto de marca sobre superficies claras.
- **Banda vegetal** (`#F1F6DC`, borde `#D3E2A8`): newsletter y talón de acompañantes.
- **Hoja** (`#FFFFFF`), **hoja secundaria** (`#EDF2E9`), **regla** (`#D8E0D4`): tarjetas y filas del directorio.
- **Verde** (`#166534`) y **rojo** (`#B91C1C`): estado de inscripción y cancelación, siempre acompañados de palabra.

## Typography

**Display:** `Barlow Condensed` 800, mayúsculas, interlineado 0.92. H1 de portada y cabeceras de calendario: 72px en escritorio, 46px en móvil; títulos de sección 34–44px; ficha de carrera 58px.

**Body / UI:** `Inter`. Título de carrera 15px/700; metadatos 13px/600 `#5A5E66`; lugar 13px/400. Cifras con `tabular-nums`.

## Layout

Ancho de trabajo `max-w-[1288px]` con 16px de padding en móvil y 24px desde `sm`.

- **Portada:** hero verde bosque con luz lima, H1 «ENCUENTRA TU PRÓXIMA CARRERA», buscador grande, pills de acceso rápido y clúster original de dorsal/medallas; a continuación próximas carreras, «¿Qué te apetece correr?», provincias, cercanía, cifras reales de cobertura, blog y newsletter.
- **Calendario:** banda oscura con título y contador, filtros en columna lateral izquierda y listado agrupado por mes.
- **Ficha:** banda oscura con badge de fecha, título, datos clave y CTA; bloques blancos `rounded-[22px]` para descripción, guía Animar e islas interactivas.

## Components

- **Date badge:** `56×56`, radio 10px, fondo bosque, día en Barlow Condensed 26/800, mes en 12/800 con tracking 0.08.
- **RaceCard:** hoja blanca `rounded-[14px]` con borde `#D8E0D4`, `p-3`, badge de fecha, título, disciplina/distancia, lugar, píldora de inscripción y acciones.
- **RaceLedger:** filas `border-b border-line px-1 py-4`, con agrupación opcional por mes.
- **Ticket tab:** botón lima en Barlow Condensed 800 mayúsculas para la acción principal sobre bosque.
- **Animar stub:** fondo verde pálido, borde izquierdo discontinuo verde y dos perforaciones circulares; envuelve `SpectatorGuide` sin alterar su comportamiento.

## Do's and Don'ts

### Do:
- Usar el badge de fecha y la jerarquía Barlow/Inter en todas las superficies de carrera.
- Mantener la cabecera oscura única con todas las rutas accesibles desde menú y pills.
- Declarar «por confirmar» cuando falte un dato.
- Comprobar `scrollWidth === innerWidth` a 390px: no reproducir desbordamiento horizontal.

### Don't:
- No volver a la combinación genérica negro/naranja ni usar degradados de texto.
- No copiar assets, textos ni logotipos de runero.es.
- No exponer propuestas con `pendingReview: true` en páginas públicas.
- No inventar testimonios, casos de estudio ni métricas.
