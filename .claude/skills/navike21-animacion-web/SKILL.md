---
name: navike21-animacion-web
description: 'Cómo diseñar e implementar animaciones web de nivel profesional con GSAP en la web de navike21 (Next.js 16 App Router, React 19, Tailwind 4, Lenis). Úsala siempre que se pida animar algo en navike21.com o en un proyecto Next.js/React parecido: textos que entran o se encienden con el scroll, secciones fijadas, carruseles horizontales, contadores, flechas y botones, checkbox y switches, menús y overlays, blur, videos de fondo, secuencias de imágenes, transiciones entre páginas, elementos que viajan de una tarjeta a su página interna, o escenas 3D (CSS 3D, Three.js, React Three Fiber). También cuando se pida revisar por qué una animación se corta, salta, va lenta o no respeta "reducir movimiento", aunque no se mencione GSAP.'
---

# Animación web en navike21

La web de navike21 debe sentirse "increíblemente trabajada": nada aparece de golpe, todo entra con intención y el scroll cuenta una historia. Esta skill reúne cómo se hace eso sin romper rendimiento, accesibilidad ni las reglas de diseño del proyecto.

## Stack y piezas que ya existen (reutilízalas antes de crear nada)

- `gsap` 3.15 (todos los plugins son gratis desde 2025, también para uso comercial; se importan como `gsap/NombrePlugin`, sin registro privado ni token).
- `@gsap/react` → `useGSAP` con `scope`.
- `lenis` para scroll suave en mouse/trackpad, sincronizado al `gsap.ticker` (`startSmoothScroll` en `src/modules/site/presentation/scroll/scenes.ts`).
- `src/shared/ui/lib/motion.ts`: exporta `gsap`, `ScrollTrigger`, `useGSAP`, `MOTION_OK`, `FINE_POINTER` y `motionAllowed()`. Registra los plugins ahí, una sola vez; no registres plugins dentro de componentes.
- Piezas ya hechas: `ArrowLabel` (texto se corre y la flecha se traza en 0,5 s), `LightUpWords` (palabras que se encienden con el scroll), `RisingWords`, `RollingNumber` (dígitos que ruedan), `HorizontalLane`, `FooterMotion`, escenas de portada en `scenes.ts`.
- Transiciones de vista en `src/shared/ui/lib/transitions.tsx`: `SharedElement` (portada o foto que viaja de la tarjeta a su página, por `kind` e `id`), `StillHeader` (el header queda quieto) y `PageTransition` (la página sale rápido y la nueva sube). Las rutas públicas las montan en `template.tsx` de `(site)`, `proyectos` y `servicios`; las curvas están en `src/app/globals.css`.
- Variante Tailwind `short` (ancho ≥1024 y alto ≤860) para pantallas bajas como 1366×768.

## Reglas del proyecto (vienen del dueño, no se negocian)

1. **Los botones no se mueven de su sitio** en hover, focus ni press: nada de sombras exteriores, subidas que desplacen el layout ni bordes que cambien la caja. Si hay borde, que aparezca sin cambiar la estructura.
2. **Flechas: 0,5 s** (`ARROW_SECONDS`), texto y flecha con la misma curva pareja `power1.inOut`. La línea se traza de izquierda a derecha y la punta sale desde la línea hacia afuera. Brillo de botones `--duration-sheen: 500ms`.
3. **Entradas** con la curva de diseño "salida suave" `expo.out`. Tokens de duración en `theme.css`: 90 / 160 / 240 / 500 ms.
4. **Todo se anima con el scroll, de ida y vuelta** (sus palabras: "toda animación será por el scroll, eso incluye los textos y elementos"). Marca el HTML y deja que `revealOnScroll` y `scrollOutHero` (`scroll/scenes.ts`) lo animen: `data-reveal` (texto o bloque que sube), `data-reveal="image"` (foto que se abre desde un marco), `data-reveal-items` / `data-reveal-items="image"` (hijos de una lista o cuadrícula, los de una misma fila uno tras otro) y `data-hero-text` (el texto de portada se va al bajar y vuelve al subir). Las páginas sin escenas propias se envuelven en `ScrollScenes`. Lo único por tiempo es la entrada de la portada que ya está a la vista al cargar.
5. **Nada se corta**: deja aire para descendentes (g, j, p) en máscaras; prueba en 1366×768 y en móvil.
6. Sin Motion/Framer Motion: la arquitectura aprobada es GSAP + Lenis + transiciones de vista.

## Cómo elegir la herramienta

| Necesito…                                                                                            | Usa                                                                                     | Lee                               |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------- |
| Texto que entra por líneas, palabras o letras; texto que se "descifra"                               | SplitText (`autoSplit` + `onSplit`), ScrambleText                                       | `references/texto.md`             |
| Algo ligado al scroll: reveal, scrub, sección fijada, carril horizontal, tarjetas apiladas, parallax | ScrollTrigger (+ `position: sticky` cuando alcance)                                     | `references/scroll.md`            |
| Contador que sube, dígitos que ruedan                                                                | `RollingNumber` o tween de un objeto con `snap`                                         | `references/texto.md`             |
| Trazar o deformar un SVG, checkbox, switch, iconos, flechas                                          | DrawSVG, MorphSVG, MotionPath, `pathLength="100"`                                       | `references/svg-y-micro.md`       |
| Botón magnético, cursor propio, hover de proximidad                                                  | `gsap.quickTo`, Observer                                                                | `references/svg-y-micro.md`       |
| Menú a pantalla completa, modal, overlay, cortinas                                                   | timeline + `clip-path` / máscara SVG, Flip                                              | `references/overlays-y-medios.md` |
| Blur, video de fondo, secuencia de imágenes, revelado de foto                                        | cross-fade de capas, `<video>` con poster, canvas                                       | `references/overlays-y-medios.md` |
| Cambiar de página con transición; tarjeta → página interna conservando la imagen                     | `<ViewTransition>` de React 19.3 (nativo en Next 16) + GSAP para la coreografía interna | `references/transiciones.md`      |
| Profundidad, inclinación, objeto 3D, escena WebGL con scroll                                         | CSS 3D primero; Three.js/R3F u OGL solo si se gana su peso                              | `references/3d.md`                |
| Revisar rendimiento o accesibilidad                                                                  | —                                                                                       | `references/calidad.md`           |

## Flujo de trabajo

1. **Entiende la intención**: qué debe sentir la persona y qué comunica el movimiento (llegada, jerarquía, continuidad, dirección). Si no comunica nada, no lo animes.
2. **Busca si ya existe** una pieza en `@shared/ui` o `@modules/site/presentation` que lo haga o casi. Extiende antes de duplicar.
3. **Escribe la versión sin movimiento primero**: el contenido debe verse completo y correcto si JavaScript no corre o si la persona pidió reducir movimiento. Las animaciones parten de un `from` sobre un estado final ya visible, nunca dejan contenido oculto por CSS esperando a JS.
4. **Implementa con `useGSAP({ scope })`** y `gsap.matchMedia()` (o `MOTION_OK`/`motionAllowed()`); handlers creados después con `contextSafe`. Nada de `setState` por frame.
5. **Mide**: 60 fps al hacer scroll en Chrome DevTools (Performance, CPU 4× más lento), sin saltos de layout (CLS), en 1440, 1366×768 y móvil. Revisa INP en interacciones.
6. **Prueba**: Vitest + happy-dom para la lógica (duraciones, que `matchMedia` reducido no anime, cleanup). Sonar pide 80 % de cobertura en código nuevo.
7. **Documenta** en el JSDoc qué hace la animación en palabras de diseño ("la portada se acerca despacio y el título sube línea por línea").

## Patrón base en React

```tsx
'use client'
import { gsap, useGSAP, MOTION_OK } from '@shared/ui'
import { useRef } from 'react'

export const Reveal = ({
  children,
}: {
  readonly children: React.ReactNode
}) => {
  const scope = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('[data-reveal]', {
          y: 24,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: scope.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })
      })
      return () => mm.revert()
    },
    { scope },
  )
  return <div ref={scope}>{children}</div>
}
```

## Errores que ya nos pasaron (no repetir)

- GSAP redondea px: para trazos usa `pathLength="100"` y anima `strokeDashoffset` de 100 a 0, no `pathLength="1"`.
- `expo.out` en un movimiento corto se ve instantáneo; para hover usa `power1.inOut`/`power2.out`.
- Máscaras con `overflow: hidden` cortan la g: agrega `padding-block` y compénsalo con margen negativo, o usa `clip-path: inset(-0.2em 0)`.
- La hamburguesa → X en dos movimientos (se juntan y luego giran 45°), no un giro de 90° que se ve tosco.
- `ScrollTrigger.refresh()` después de que carguen fuentes, imágenes o cambie la ruta; si no, los puntos de disparo quedan corridos.

## Checklist antes de dar por hecha una animación

- [ ] Con "reducir movimiento" activado el contenido se ve completo, sin desplazamientos grandes (opacidad corta como máximo).
- [ ] Todo lo que se mueve solo por más de 5 s junto a otro contenido (video, marquesina, carrusel automático) tiene botón de pausa (WCAG 2.2.2).
- [ ] Solo se animan `transform`, `opacity`, `clip-path` o variables que no causan layout.
- [ ] Hay cleanup: `useGSAP` revierte, SplitText hace `revert()`, se matan ScrollTriggers y listeners.
- [ ] No hay saltos al cargar (CLS) ni contenido invisible si falla JS.
- [ ] Se probó en 1440, 1366×768, tablet y móvil, con mouse y con touch.
- [ ] Los botones no cambian de tamaño ni posición en ningún estado.
- [ ] Peso: ninguna librería nueva sin justificar su costo en KB; lo pesado (3D, video) se carga diferido y solo donde aporta.
