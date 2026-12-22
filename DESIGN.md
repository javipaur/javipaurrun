---
name: RunHub — Asfalto y naranja
description: Directorio de carreras populares en España con bandas de asfalto, tipografía condensada y tarjetas de fecha sobre papel claro.
colors:
  action: "#ff5a1f"
  action-light: "#ff8a3d"
  primary-deep: "#c2410c"
  warm: "#fff1ea"
  warm-line: "#ffd3bf"
  asphalt: "#0e0f12"
  asphalt-line: "#2e3139"
  chalk: "#f4f2ee"
  background: "#f4f2ee"
  surface: "#ffffff"
  surface-muted: "#f6f5f2"
  border: "#e4e1da"
  text-primary: "#0e0f12"
  text-secondary: "#3a3e47"
  text-tertiary: "#5a5e66"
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

# Design System: RunHub — Asfalto y naranja

## Overview

RunHub es un directorio rápido de carreras populares en España. La interfaz toma la energía de una salida de carrera: bandas de asfalto con resplandor cálido, titulares condensados en mayúsculas y tarjetas blancas sobre papel claro con un badge de fecha en negro. La prioridad es **encontrar carrera rápido**: fecha, nombre, lugar y estado de inscripción legibles de un vistazo.

Los datos ausentes se declaran («por confirmar», «Precio por confirmar»), nunca se inventan. Las propuestas pendientes de moderación nunca aparecen en superficies públicas.

**Key Characteristics:**
- Cabecera y pie de asfalto (`#0e0f12`) con una sola barra de navegación.
- Titulares `Barlow Condensed` 800 en mayúsculas; textos e interfaz en `Inter`.
- Badge de fecha `56×56`: día grande + mes condensado.
- Naranja de acción (`#ff5a1f`) sobre asfalto y sobre papel, con tinta negra para máximo contraste.
- Talón perforado para acompañantes como pieza reconocible de la guía Animar.

## Colors

- **Asfalto** (`#0E0F12`): cabecera, pie, hero, ficha de carrera y badge de fecha; línea interna `#2E3139`.
- **Chalk** (`#F4F2EE`): texto sobre asfalto y fondo global.
- **Naranja de acción** (`#FF5A1F`), con matiz `#FF8A3D` y profundidad `#C2410C`: botón principal, pestaña de inscripción y foco. Sobre asfalto lleva tinta `#0E0F12`.
- **Banda cálida** (`#FFF1EA`, borde `#FFD3BF`): newsletter y talón de acompañantes.
- **Hoja** (`#FFFFFF`), **hoja secundaria** (`#F6F5F2`), **regla** (`#E4E1DA`): tarjetas y filas del directorio.
- **Verde** (`#166534`) y **rojo** (`#B91C1C`): estado de inscripción y cancelación, siempre acompañados de palabra.

## Typography

**Display:** `Barlow Condensed` 800, mayúsculas, interlineado 0.92. H1 de portada y cabeceras de calendario: 72px en escritorio, 46px en móvil; títulos de sección 34–44px; ficha de carrera 58px.

**Body / UI:** `Inter`. Título de carrera 15px/700; metadatos 13px/600 `#5A5E66`; lugar 13px/400. Cifras con `tabular-nums`.

## Layout

Ancho de trabajo `max-w-[1288px]` con 16px de padding en móvil y 24px desde `sm`.

- **Portada:** hero de asfalto con resplandor naranja, H1 «ENCUENTRA TU PRÓXIMA CARRERA», buscador grande, pills de acceso rápido y clúster original de dorsal/medallas; a continuación próximas carreras, «¿Qué te apetece correr?», provincias, cercanía, cifras reales de cobertura, blog y newsletter.
- **Calendario:** banda oscura con título y contador, filtros en columna lateral izquierda y listado agrupado por mes.
- **Ficha:** banda oscura con badge de fecha, título, datos clave y CTA; bloques blancos `rounded-[22px]` para descripción, guía Animar e islas interactivas.

## Components

- **Date badge:** `56×56`, radio 10px, fondo asfalto, día en Barlow Condensed 26/800, mes en 12/800 con tracking 0.08.
- **RaceCard:** hoja blanca `rounded-[14px]` con borde `#E4E1DA`, `p-3`, badge de fecha, título, disciplina/distancia, lugar, píldora de inscripción y acciones.
- **RaceLedger:** filas `border-b border-line px-1 py-4`, con agrupación opcional por mes.
- **Ticket tab:** botón naranja en Barlow Condensed 800 mayúsculas para la acción principal sobre asfalto.
- **Animar stub:** fondo cálido, borde izquierdo discontinuo naranja y dos perforaciones circulares; envuelve `SpectatorGuide` sin alterar su comportamiento.

## Do's and Don'ts

### Do:
- Usar el badge de fecha y la jerarquía Barlow/Inter en todas las superficies de carrera.
- Mantener la cabecera oscura única con todas las rutas accesibles desde menú y pills.
- Declarar «por confirmar» cuando falte un dato.
- Comprobar `scrollWidth === innerWidth` a 390px: no reproducir desbordamiento horizontal.

### Don't:
- No introducir el azul de la guía anterior ni degradados de texto.
- No copiar assets, textos ni logotipos de runero.es.
- No exponer propuestas con `pendingReview: true` en páginas públicas.
- No inventar testimonios, casos de estudio ni métricas.
