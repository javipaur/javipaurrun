# Procedencia de las capturas de revisión

Generadas el 2026-11-27 desde el servidor de desarrollo local (`http://localhost:3100`) con Puppeteer y Chromium. Se desactivaron animaciones y transiciones por DOM y se emuló `prefers-reduced-motion: reduce`, para que la revisión juzgue composición y no movimiento.

Los datos son reales: 36 carreras sembradas desde la API pública de `https://running.javierpalacio.es` (páginas 1-3). No se inventaron carreras, distancias, horas ni precios. Los campos ausentes se muestran como «por confirmar».

| Archivo | Viewport | Captura | Procedencia |
| --- | --- | --- | --- |
| `home-desktop.png` | 1440 × 900 | 1440 × 3251 | `/`, document top, fullPage |
| `home-mobile.png` | 390 × 844 | 390 × 4603 | `/`, document top, clip a 390 px de ancho |
| `calendario-desktop.png` | 1440 × 900 | 1440 × 2107 | `/calendario`, document top, fullPage |
| `calendario-mobile.png` | 390 × 844 | 390 × 2746 | `/calendario`, document top, clip a 390 px de ancho |
| `ficha-desktop.png` | 1440 × 900 | 1440 × 2550 | `/carrera/10k-de-carabanchel-2`, document top, fullPage |
| `ficha-mobile.png` | 390 × 844 | 390 × 4315 | `/carrera/10k-de-carabanchel-2`, document top, clip a 390 px de ancho |

La primera ronda de `home-mobile.png` midió 816 px por un desbordamiento horizontal de la rejilla de la portada; se corrigió con pistas `minmax(0,1fr)` y `min-w-0` y se recapturó a 390 px reales.

Verificación acompañante sobre las seis páginas: `scrollWidth` = `innerWidth` en móvil, campo azul por delante del rail a 390 px (`y=107` frente a `y=598`), footer sobre papel `#F4F2EC`, y cero errores de hidratación o de página en consola.
