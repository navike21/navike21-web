# Rendimiento y accesibilidad

## Rendimiento

- Anima `transform` y `opacity` (y `clip-path` con moderación). No animes `top/left/width/height/margin` ni sombras grandes.
- `will-change` solo durante la animación y en pocos elementos; GSAP ya promueve capas con `force3D`.
- `gsap.quickTo`/`quickSetter` para lo que se actualiza en cada movimiento del puntero o del scroll.
- Un ScrollTrigger por sección cuando se pueda; `ScrollTrigger.batch` para listas; `sticky` antes que `pin`.
- No guardes valores por frame en estado de React; escribe al DOM o a refs.
- Lo pesado (3D, video, secuencias) se carga diferido y fuera de la primera pantalla salvo que sea la portada; la portada no debe empeorar el LCP (imagen con `priority`, video con poster).
- Pantallas: 1440, 1366×768 (`short`), tablet y móvil; DevTools con CPU 4× más lenta.
- Métricas: CLS 0 en las entradas (nada se mueve de su sitio al cargar), INP bajo en botones y menú (la animación nunca bloquea el clic).

- Luces (`Glow`): sin `filter: blur`; el degradado radial ya es suave. Un blur de 40 px en luces de 900–1300 px cuesta GPU en cada cuadro de scroll.
- `ScrollTrigger.config({ ignoreMobileResize: true })` en `motion.ts`: en móvil la barra de direcciones no obliga a medir todo otra vez.
- Medido el 24 dic (preview, 1920×903): el código usa menos de 9 ms por cuadro al hacer scroll, sin tareas largas, CLS 0,003 y LCP 0,7 s. Para medir otra vez: un `requestAnimationFrame` que registre el tiempo entre cuadros mientras `scrollTo` baja la página, con y sin trabajo extra simulado por cuadro.

## Accesibilidad

- `prefers-reduced-motion: reduce`: sin desplazamientos, zooms ni parallax; a lo sumo fundidos cortos. Usa `gsap.matchMedia()` o `MOTION_OK`. Las transiciones de vista llevan su propia regla CSS.
- WCAG 2.2.2 (nivel A): lo que se mueve solo por más de 5 s junto a otro contenido necesita pausar, detener u ocultar (video de fondo, marquesinas, carruseles automáticos). Mejor un solo control que pause todo.
- WCAG 2.3.3 (AAA, recomendado): el movimiento que dispara la interacción se puede desactivar; respetar reducir movimiento lo cubre.
- Nada que parpadee más de 3 veces por segundo.
- El contenido es accesible sin JS y con lector de pantalla: SplitText con `aria: 'auto'`, números reales en el HTML, decoraciones `aria-hidden`.
- El foco visible nunca se anima ni se esconde; los menús atrapan el foco y lo devuelven.

## Pruebas

- Vitest + happy-dom: que con `matchMedia` reducido no se creen tweens; duraciones clave (`ARROW_SECONDS`); cleanup (no quedan ScrollTriggers tras desmontar: `ScrollTrigger.getAll().length`).
- `src/test/setup.ts` ya simula `matchMedia`; reutilízalo.
- Revisión manual: grabación corta en 1366×768 y en móvil antes de pasar a producción.
