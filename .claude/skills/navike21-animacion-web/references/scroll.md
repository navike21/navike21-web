# Scroll

## Base

- Lenis maneja el scroll suave (solo mouse/trackpad; en móvil queda el scroll nativo) y llama `ScrollTrigger.update()` en cada scroll. Un solo bucle de animación: `gsap.ticker` llama `lenis.raf`, con `lagSmoothing(0)`. No crees otro `requestAnimationFrame` para lo mismo.
- No uses ScrollSmoother aquí: pide una estructura `#smooth-wrapper/#smooth-content` que choca con el header fijo y con las transiciones de vista, y Lenis ya cumple.
- `ScrollTrigger.refresh()` después de que carguen fuentes (`document.fonts.ready`), imágenes que cambian altura y tras cambiar de ruta.
- `start`/`end` en palabras: `'top 80%'` = cuando el borde superior del elemento llega al 80 % de la ventana.

## Recetas

| Efecto                                | Receta                                                                                                  | Notas                                                                        |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Reveal al entrar                      | `toggleActions: 'play none none reverse'`                                                               | Ida y vuelta, como pide el dueño                                             |
| Reveal de muchos elementos            | `ScrollTrigger.batch('[data-card]', { onEnter: b => gsap.to(b, {...stagger}) })`                        | Más barato que un trigger por tarjeta                                        |
| Scrub ligado al scroll                | `scrub: 0.3`–`1`                                                                                        | `scrub: 0.3` se ve casi igual que 0.1 y gasta menos CPU                      |
| Sección fijada (capítulos)            | Prefiere `position: sticky` + un trigger que solo lea el avance                                         | `pin` agrega pin-spacers y recalcula layout; úsalo solo si sticky no alcanza |
| Carril horizontal                     | sección alta + `x: () => -(track.scrollWidth - innerWidth)` con `scrub` e `invalidateOnRefresh`         | Ya existe `HorizontalLane`                                                   |
| Tarjetas apiladas                     | cada tarjeta `sticky top-X`, la de abajo escala a 0.94 y oscurece con el avance de la siguiente         | Sin pin                                                                      |
| Parallax                              | `yPercent` ±10–15 en la imagen dentro de un marco con overflow                                          | `driftHeroPhoto`                                                             |
| Zoom de imagen al hacer scroll        | `scale 1.2 → 1` + `clip-path: inset(10% 10%) → inset(0)` con scrub                                      | Bueno para portadas de casos                                                 |
| Barra de progreso de lectura          | `gsap.quickSetter(bar, 'scaleX')` en `onUpdate`                                                         | O CSS `animation-timeline: scroll()` (Baseline desde oct. 2026)              |
| Velocidad de scroll (skew)            | `ScrollTrigger` `onUpdate: self.getVelocity()` → `quickTo` de `skewY` con clamp ±6                      | Úsalo con cuidado, marea                                                     |
| Máscara SVG en persianas o cuadrícula | `<mask>` con rects blancos creados por JS, `scrub: 2`, `shape-rendering="crispEdges"` y +0.01 de solape | Para transición entre dos fotos a pantalla completa                          |

## Una sola fuente de avance

Para escenas complejas usa **un** ScrollTrigger por sección y deriva varios avances de su `progress` (con `gsap.utils.mapRange`/`clamp`) en lugar de apilar triggers que se pisan. Dentro de `onUpdate` usa `gsap.set` o `quickSetter`, nunca `gsap.to` (crea un tween por frame).

## CSS scroll-driven

`animation-timeline: view()` / `scroll()` ya es Baseline (Chrome 115, Safari 26, Firefox 159). Corre fuera del hilo principal y no necesita JS, pero no fija secciones ni orquesta timelines. Úsalo para detalles sueltos (barra de progreso, un fade simple). Firefox exige un `animation-duration` distinto de 0. El estándar del proyecto sigue siendo GSAP para que todo comparta curvas y reglas.

## Pantallas bajas y móvil

- En `short` (≥1024 de ancho y ≤860 de alto) reduce distancias y fija carruseles centrados bajo el menú.
- En móvil: menos scrub, sin Lenis, sin `pin` largo (la barra de direcciones de iOS cambia la altura: usa `svh`/`dvh` y `ScrollTrigger.config({ ignoreMobileResize: true })`).
