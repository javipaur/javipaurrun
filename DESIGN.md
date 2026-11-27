---
name: RunHub — Guía del corredor
description: Directorio de carreras populares en España presentado como una guía impresa de bolsillo.
colors:
  primary: "#1b4dff"
  primary-deep: "#1438c4"
  primary-light: "#5b7dff"
  primary-wash: "#e8eeff"
  primary-wash-strong: "#d3deff"
  paper: "#f4f2ec"
  ink: "#12141a"
  surface: "#fbf9f4"
  surface-hover: "#f6f2e9"
  surface-secondary: "#ece8dc"
  border: "#d4cebd"
  border-light: "#e6e1d4"
  text-secondary: "#4c4c46"
  text-tertiary: "#6f6f66"
  success: "#0f7a55"
  error: "#c62f1f"
  code-media: "#6d3bd1"
  code-marcha: "#a86a00"
  code-orientacion: "#0b6f9e"
typography:
  display:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "clamp(1.875rem, 5vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "clamp(1.5rem, 3vw, 2.25rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
  body:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Geist, Arial, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    letterSpacing: "0.18em"
rounded:
  sm: "2px"
  md: "4px"
  lg: "6px"
  xl: "8px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  "2xl": "32px"
  "3xl": "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  chip-active:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  program-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "20px"
---

# Design System: RunHub — Guía del corredor

## Overview

**Creative North Star: "La guía del corredor"**

RunHub se parece a un programa de carreras impreso que se reparte en la salida: papel, tinta y un único campo azul que ocupa una región entera. La información se alinea en filas tabulares con reglas finas, no en tarjetas de catálogo intercambiables. La fecha es una cifra grande; la disciplina es un código de tres letras con leyenda; el lugar y la distancia son datos aceptados tal cual llegan.

La guía sirve a dos lectores a la vez. Quien corre busca fecha, distancia e inscripción de un vistazo. Quien acompaña encuentra su talón perforado —puntos para ver pasar, horarios estimados y mapa— sin salir de la misma vista. Allí donde el dato no existe, la interfaz lo dice: «por confirmar», «Precio por confirmar». Rellenar huecos con valores inventados rompería la confianza que este sistema construye.

El rechazo visual es explícito: no hay héroe de fotografía con tarjetas gemelas, no hay degradado naranja como identidad, no hay píldoras blandas para cifras ni sombras de producto. El azul es un campo, no un adorno.

**Key Characteristics:**
- Papel de programa, tinta y un solo azul saturado como materiales exclusivos.
- Filas de libro de carreras con cifras tabulares y reglas de 1px.
- Código de disciplina con leyenda: el color siempre significa algo.
- Talón perforado para acompañantes como pieza recurrent e identificable.
- Datos ausentes declarados, nunca estimados.

## Colors

Tres materiales —papel, tinta y un azul de campo— más una leyenda funcional de disciplinas.

### Primary

- **Campo azul de carrera** (#1B4DFF): el azul inunda la ficha de la próxima carrera, los códigos de asfalto, los botones principales y el borde de foco. Es un bloque, nunca un detalle.
- **Azul de pulso** (#1438C4): estado de hover del botón principal; el único descenso de tono del azul.
- **Azul claro** (#5B7DFF) y **lavados** (#E8EEFF, #D3DEFF): matices del mismo campo para fondos tenues y estados suaves, sin introducir un segundo acento.

### Secondary

Los colores de disciplina son códigos, no decoración. Siempre acompañan a un código de tres letras y a su etiqueta: media maratón violeta (#6D3BD1), maratón rojo (#C62F1F), trail verde (#0F7A55), marcha ámbar (#A86A00), orientación azul petrol (#0B6F9E). Ciclismo, triatlón y natación reutilizan esos mismos valores; la leyenda, no el tono, distingue la disciplina.

El verde y el rojo también señalan, respectivamente, inscripciones abiertas y cancelación; el significado lo da siempre la palabra que los acompaña.

### Neutral

- **Papel de programa** (#F4F2EC): fondo global; la rejilla fina de 48px se dibuja con tinta al 4,5%.
- **Tinta** (#12141A): texto principal, pestaña de billete y contorno de botones secundarios.
- **Hoja** (#FBF9F4), **hoja al hover** (#F6F2E9) y **hoja secundaria** (#ECE8DC): superficies de programación; se diferencian por tono, no por sombra.
- **Regla** (#D4CEBD) y **regla clara** (#E6E1D4): separadores de filas y de campos.
- **Texto secundario** (#4C4C46) y **texto terciario** (#6F6F66): etiquetas y datos de baja jerarquía, nunca el dato principal.

### Named Rules

**The Single Field Rule.** El azul saturado ocupa regiones enteras; jamás se reparte en píldoras, chips de adorno ni degradados.

**The Legend Rule.** Ningún color de disciplina aparece sin su código de tres letras y su etiqueta legible.

## Typography

**Display Font:** Geist (con respaldo Arial, sans-serif)
**Body Font:** Geist (con respaldo Arial, sans-serif)
**Label/Mono Font:** Geist en versalitas; `font-mono` queda reservado a usos técnicos heredados.

**Character:** Una sans neutra y apretada en las cifras. La personalidad no está en la forma de las letras sino en el ritmo: mayúsculas espaciadas para el índice, números grandes con seguimiento negativo para la fecha, y tabular-nums para que las columnas cuadren.

### Hierarchy

- **Display** (800, `clamp(1.875rem, 5vw, 3.75rem)`, interlineado 0.95, tracking -0.04em): el nombre de la próxima carrera dentro del campo azul.
- **Headline** (800, `clamp(1.5rem, 3vw, 2.25rem)`, tracking -0.02em): títulos de sección de la guía.
- **Title** (700, 1.125rem, tabular): valores de fecha, distancia y lugar en la ficha de portada.
- **Body** (400, 0.875rem; 0.75rem para notas): descripción de carrera y textos de acompañamiento.
- **Label** (700, 0.6875rem, tracking 0.18em, mayúsculas): kicker, encabezados de columna y etiquetas `dt`.

### Named Rules

**The Tabular Rule.** Toda cifra —día, distancia, contadores— usa `tabular-nums` y tracking -0.02em. Nunca se disfraza con una píldora ni con un redondeo grande.

## Layout

El ancho de trabajo es `max-w-7xl` (1280px) con padding 16px en móvil y 24px desde `sm`. La portada se organiza como una hoja impresa: una regla superior con la marca y los contadores, un rail de fechas de 13rem (208px) a la izquierda y el campo azul a la derecha en `lg`; debajo, una faja de búsqueda más el talón de 19rem (304px). En móvil el campo azul pasa al frente y el rail se convierte en una tira horizontal con scroll sin barra.

El listado es una rejilla de columnas fijas: fecha 3.25rem, tipo 2.25rem, carrera flexible, lugar 8rem, distancia 7.5rem y acción 1.5rem; en móvil se reduce a fecha, código, nombre y acción, con lugar y distancia plegados bajo el nombre. El ritmo vertical se apoya en 12px entre filas y 24px entre bloques; los márgenes de hombro son parte de la composición, no relleno.

## Elevation & Depth

El sistema es plano por defecto: las superficies se diferencian por tono de papel y por reglas de 1px. No hay sombras de producto. El único halo activo en las piezas nuevas es el del botón principal, una sombra azul tenue que refuerza la pestaña sin elevarla.

### Shadow Vocabulary

- **Halo de billete** (`box-shadow: 0 4px 12px -6px rgb(27 77 255 / 0.55)`): solo en el botón principal.
- **Regla fina** (`border: 1px solid #d4cebd`): profundidad estructural de hojas, filas y talones.

### Named Rules

**The Hairline Rule.** Una regla de 1px define el límite antes que una sombra. Si una superficie necesita destacar, cambia de tono de papel o cambia el borde a azul.

## Shapes

El radio es casi siempre `2px` (`--radius-sm`): hojas, botones, chips, campos y códigos comparten la misma esquina casi cuadrada. La pestaña de billete es un rectángulo de tinta con ese radio, no una píldora. El talón de acompañantes se reconoce por su borde izquierdo discontinuo azul y dos perforaciones circulares de 12px que simulan el troquel del programa. No hay esquinas muy redondeadas ni tarjetas flotantes.

## Components

### Buttons

- **Shape:** casi cuadrado (2px de radio), sin píldoras.
- **Primary:** campo azul (#1B4DFF) con texto blanco, bold 14px, padding 10px 20px y halo tenue; la acción principal se trata como pestaña de billete cuando va sobre el campo azul (bloque de tinta con mayúsculas espaciadas).
- **Hover / Focus:** el botón principal baja a #1438C4; el foco siempre es un contorno azul de 2px con 2px de separación.
- **Secondary:** contorno de tinta de 1px sobre fondo transparente; al hover invierte, tinta de fondo y papel de texto.

### Chips

- **Style:** texto de 11px bold en mayúsculas, fondo transparente, borde de regla y radio 2px. Son etiquetas de índice, no píldoras.
- **State:** activo = fondo azul y texto blanco; hover = borde y texto azules. Los estados de carrera Cancelada/Abiertas usan rojo/verde con la palabra escrita.

### Program sheet / ledger row

- **Corner Style:** 2px; borde de regla de 1px.
- **Background:** hoja (#FBF9F4) sobre papel (#F4F2EC); al hover, hoja al hover (#F6F2E9).
- **Border:** filas separadas por reglas de 1px; la última fila no lleva regla.
- **Internal Padding:** 12px vertical, 16px horizontal en el listado; 20px en la hoja de ficha.
- **Behavior:** cada fila es un único enlace a la ficha, con el nombre en negrita y una flecha que pasa a azul al hover.

### Fields

- **Style:** caja casi cuadrada (2px), fondo de hoja, borde de regla, texto de 14px, padding 8px 12px.
- **Focus:** borde azul y anillo de 2px con 18% de opacidad de azul; sin sombra de producto.
- **Search de portada:** excepción deliberada — campo transparente sobre papel, subrayado inferior de tinta de 2px y botón principal adosado.

### Discipline code

Cuadrado de 2rem × 2rem, radio 2px, fondo del color de disciplina y código de tres letras en blanco, 10px bold con tracking 0.04em. Siempre lleva un `title` con el nombre completo y una etiqueta visible en la fila o en la leyenda.

### Animar stub (signature)

Talón de acompañantes: fondo de hoja, borde de regla, borde izquierdo discontinuo azul de 3px y dos perforaciones circulares de 12px recortadas en los extremos. Contiene un kicker azul, una pregunta en negrita y un enlace a la guía Animar. Envuelve el componente `SpectatorGuide` existente sin alterar su comportamiento.

### Ticket tab (signature)

Bloque de tinta con texto blanco en mayúsculas, 13px bold, tracking 0.06em, padding 12px 20px y radio 2px. Es la acción principal dentro del campo azul; al hover pasa a negro.

## Procedencia de las capturas

Las seis capturas de `.impeccable/review/` se generaron desde el servidor local con datos reales de la API pública, animaciones desactivadas y `prefers-reduced-motion: reduce`. Viewports, dimensiones y la corrección del desbordamiento móvil se documentan en `.impeccable/review/MANIFEST.md`.

## Do's and Don'ts

### Do:

- **Do** alinear fecha, disciplina, nombre, lugar y distancia en columnas con reglas de 1px.
- **Do** usar el azul (#1B4DFF) como campo o como código, con su leyenda.
- **Do** escribir «por confirmar» cuando distancia, hora, lugar o precio no existan.
- **Do** mantener las cifras en tabular-nums y el día en 2 dígitos.
- **Do** conservar el talón perforado como entrada del acompañante a la misma carrera.

### Don't:

- **Don't** construir la portada con foto de héroe y tarjetas gemelas.
- **Don't** aplicar degradados de texto ni el degradado naranja heredado como identidad.
- **Don't** convertir datos en píldoras blandas ni elevar tarjetas con sombras.
- **Don't** usar el color de disciplina sin código y etiqueta.
- **Don't** inventar distancia, hora, coordenadas ni precio para rellenar una fila.
