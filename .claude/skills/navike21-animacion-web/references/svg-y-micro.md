# SVG y microinteracciones

## Trazos (DrawSVG o a mano)

- El trazo necesita `stroke` visible. Funciona mejor en caminos de un solo segmento.
- A mano: `pathLength="100"`, `stroke-dasharray: 100`, anima `strokeDashoffset` 100 → 0. No uses `pathLength="1"`: GSAP redondea y el trazo queda a medias.
- DrawSVG: `gsap.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%' })`; `'50% 50%'` → `'0% 100%'` traza desde el centro hacia afuera (la punta de la flecha).

## MorphSVG y MotionPath

- `morphSVG: '#otraForma'`; si la forma se da vuelta usa `shapeIndex` (pon `'log'` para ver el valor); `MorphSVGPlugin.convertToPath('circle, rect')` para primitivas.
- MotionPath mueve un elemento por un camino (`motionPath: { path, align, autoRotate }`), útil para un punto que recorre los pasos de "Cómo trabajamos".

## Checkbox y switch

El átomo `checkbox` y `switch` existen en `@shared/ui/atoms`. Para animarlos:

- El input nativo sigue existiendo (accesible, con foco y teclado); el dibujo es un SVG decorativo `aria-hidden`.
- Anima en el **cambio**, no al montar: el estado inicial se pinta sin animación.
- Check: caja que pasa a color (160 ms) y luego el trazo del ✓ con `strokeDashoffset` 100 → 0 en 240 ms `power2.out`. Al desmarcar, el trazo vuelve en 120 ms.
- Switch: la perilla con `x` (no `left`), un leve estirado `scaleX: 1.15` a mitad de camino y vuelta.
- Puede hacerse solo con CSS (`:checked` + `transition` de `stroke-dashoffset`); prefiérelo si no hay coreografía, pesa menos.
- El foco visible no se anima ni desaparece.

## Flechas y enlaces

Usa `ArrowLabel` (0,5 s, `power1.inOut`, línea izq. → der., punta desde la línea hacia afuera, reverso en hover out). Si el contenedor tiene borde o fondo o está centrado, el texto se corre en su lugar; los botones nunca cambian de tamaño.

## Botón magnético y cursor

```ts
const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' })
const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' })
const onMove = contextSafe((e: PointerEvent) => {
  const r = el.getBoundingClientRect()
  xTo((e.clientX - (r.left + r.width / 2)) * 0.25)
  yTo((e.clientY - (r.top + r.height / 2)) * 0.25)
})
```

- **Ojo con la regla del proyecto**: el botón no se puede salir de su sitio. Si se usa magnetismo, que se mueva el **contenido interno** (icono o texto) unos pocos px dentro de la caja, no la caja.
- Cursor propio: solo con `(pointer: fine)`, el cursor nativo sigue existiendo para enlaces y campos; `quickTo` con lerp y `mix-blend-mode: difference` si hace falta contraste. Nunca escondas el cursor en formularios.
- Hover de proximidad (cuadrícula que crece cerca del cursor): calcula distancias en `pointermove` con `quickTo` por celda y limita a una cuadrícula chica.

## Iconos y estados

- Hamburguesa → X: en dos movimientos (las líneas se juntan al centro y luego giran ±45°).
- Spinner y estados de carga: CSS puro (`@keyframes`), no GSAP; están solos en pantalla y quedan fuera de la regla de 5 s.
- Toasts y chips de estado: entran con `y: 8, autoAlpha: 0` en 160 ms; salen más rápido (90–120 ms). Lo que sale debe ser más rápido que lo que entra.
