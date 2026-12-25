# Overlays, menús y medios

## Menús y overlays a pantalla completa

- Abrir con `clip-path`: `circle(0% at <x> <y>)` → `circle(150% at …)` desde el botón que lo abre, o `inset(0 0 100% 0)` → `inset(0)` como cortina. Los enlaces entran después con stagger 0.05.
- Cerrar en el orden inverso y más rápido (≈70 % del tiempo de apertura).
- Overlay con forma (onda SVG): un `path` que se morfea de plano a curvo y a plano mientras sube (demo "SVG Shape Overlays" de GSAP).
- Accesibilidad: foco atrapado dentro, `Escape` cierra, el fondo con `inert`, y al cerrar el foco vuelve al botón. La animación no debe retrasar que el menú sea usable (los enlaces ya clicables apenas aparecen).
- Modal que nace de una tarjeta: Flip (`Flip.getState(card)` → mostrar modal → `Flip.from(state, { duration: 0.6, ease: 'expo.inOut', absolute: true })`).

## Blur

- Animar `filter: blur()` es caro: el navegador vuelve a calcular el desenfoque en cada frame y el costo sube con el tamaño y el radio. `will-change` no lo arregla.
- Mejor: una copia ya desenfocada (imagen exportada o con `filter` fijo) encima y animar solo su `opacity`. Para portadas, exporta la versión desenfocada desde Figma o al subirla.
- Blur corto y chico sí vale (≤4px, ≤300 ms) para suavizar un cambio, como hace Next en el morph de las transiciones de vista.
- `backdrop-filter` fijo en el header está bien; no animes su radio, anima la opacidad de la capa.
- "Siguiente caso" ya usa portada desenfocada al 80 %: que el desenfoque esté fijo y se anime la opacidad o la escala.

## Video de fondo

```html
<video
  autoplay
  muted
  loop
  playsinline
  preload="metadata"
  poster="/poster.avif"
  aria-hidden="true"
>
  <source src="/hero.webm" type="video/webm" />
  <source src="/hero.mp4" type="video/mp4" />
</video>
```

- Sin pista de audio (`ffmpeg -an`), WebM (AV1/VP9) primero y MP4 de respaldo, 6–12 s, ≤2–3 MB, 1080p como máximo en escritorio y una versión más chica para móvil.
- `poster` siempre (es el primer pintado y puede ser el LCP).
- Carga diferida: empieza a bajar cuando se acerca a la pantalla (IntersectionObserver) y se pausa cuando sale.
- **Botón de pausa visible** si dura más de 5 s junto a otro contenido (WCAG 2.2.2, nivel A). Con reducir movimiento: solo el poster.
- Peso y costo: el plan Hobby de Vercel Blob da 1 GB en total. Un video gasta esa cuota y transferencia rápido; mídelo antes y considera servirlo desde `public/` (va por la CDN del despliegue).
- Texto encima: un degradado fijo para contraste, no dependas del cuadro del video.

## Video ligado al scroll y secuencias de imágenes

- Mover `currentTime` con el scroll se traba, sobre todo en móvil.
- Para un "estilo Apple" usa una secuencia de cuadros en `<canvas>`: cuadros WebP/AVIF, menos cuadros en móvil, carga los primeros 10 y dibuja el 1 de inmediato, el resto en segundo plano, y precarga 5 hacia la dirección del scroll. El cuadro sale de `Math.round(progress * (n - 1))`.
- Es pesado (cientos de cuadros): úsalo para una sola escena estrella, no como decoración.

## Revelado de imágenes

- `clip-path: inset(100% 0 0 0)` → `inset(0)` con `expo.out` y la imagen interna de `scale 1.2` → `1` a la vez.
- Cuadrícula aleatoria: celdas de una máscara que aparecen con `gsap.utils.shuffle` y stagger.
- WebGL (distorsión al pasar el cursor, ondas): ver `3d.md`; solo si se justifica.
