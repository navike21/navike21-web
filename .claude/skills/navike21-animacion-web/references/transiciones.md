# Transiciones entre páginas y elementos compartidos

## Decisión

- **Elemento que viaja de una página a otra** (portada de la tarjeta del proyecto → portada del caso; foto de servicio → cabecera del servicio): `<ViewTransition name>` de React 19.3. Viene con Next 16 en el App Router, no necesita dependencias ni configuración.
- **Cambio de página general** (el contenido sale y entra con dirección): `<ViewTransition>` con `transitionTypes` en `<Link>` y CSS sobre `::view-transition-*`.
- **Coreografía propia** (cortina con la marca, máscara SVG, contador de carga): GSAP sobre una capa fija, disparada al navegar, y revelado cuando la página nueva ya está lista, nunca con un temporizador fijo.
- No agregues `next-transition-router` (beta, otra dependencia, intercepta los enlaces y se cruza con ViewTransition) ni Barba (no es para React).

## Lo que ya está hecho en navike21

- `SharedElement kind="project-cover" | "project-logo" | "service-photo"` con el `id` del proyecto o la clave del servicio. Ya envuelve las portadas y logos de las tarjetas (Proyectos, Inicio), la cabecera del caso, el fondo de Siguiente caso y las fotos de Servicios. Para algo nuevo, agrega un `kind` en `transitions.tsx`.
- `StillHeader` envuelve el `<header>` de `SiteHeader`.
- Las clases `LANDING_VEIL` y `LANDING_TEXT` (de `@shared/ui`, nombradas en `globals.css` con `view-transition-name` de CSS) van en el velo oscuro y el texto de la cabecera del caso y del servicio. No uses un `<ViewTransition>` anidado para esto: React no lo nombra al entrar si no tiene pareja en la página vieja. Sin estas clases, el velo y el texto quedan bajo la foto que viaja (z-index 50) y aparecen de golpe al aterrizar. El velo entra en fundido sobre la foto en movimiento y el texto sube al final. La foto viaja 0,8 s con `--ease-landing` (arranque rápido, frenado largo): 0,5 s con curva simétrica se sentía brusco al llegar.
- `PageTransition` va en `template.tsx` de `(site)`, `proyectos` y `servicios` (los templates se vuelven a montar en cada navegación; los layouts no).
- El gestor (`/admin`) no tiene transiciones a propósito.

## Elemento compartido

```tsx
// Tarjeta en /proyectos
<Link href={`/proyectos/${slug}`} transitionTypes={['nav-forward']}>
  <ViewTransition name={`cover-${slug}`} share="morph" default="none">
    <Image src={cover} alt={alt} />
  </ViewTransition>
</Link>

// Cabecera en /proyectos/[slug]
<ViewTransition name={`cover-${slug}`} share="morph" default="none">
  <Image src={cover} alt={alt} fill priority />
</ViewTransition>
```

- Mismo `name` en las dos páginas; solo uno montado a la vez con ese nombre.
- Con `default="none"` hay que dejar `share`, si no el morph desaparece sin aviso.
- El morph solo se forma si la página destino se pinta en el mismo commit (prefetch del `<Link>`); si muestra un fallback de Suspense primero, el contenido entra con su animación de entrada.
- El botón Atrás del navegador y el gesto de volver **no animan** (React las omite para cuidar el scroll). Para volver con animación usa un `<Link transitionTypes={['nav-back']}>`.
- Personaliza el morph en CSS: `::view-transition-group(.morph) { animation-duration: 450ms }` y un blur de 3px a mitad de camino para esconder el escalado.

## Dirección y header fijo

```css
::view-transition {
  pointer-events: none;
}
::view-transition-group(site-header) {
  animation: none;
  z-index: 100;
}
::view-transition-old(site-header) {
  display: none;
}
::view-transition-new(site-header) {
  animation: none;
}
```

- El header lleva `style={{ viewTransitionName: 'site-header' }}`: el logo, el botón y la hamburguesa se quedan quietos mientras el contenido se mueve.
- El envoltorio `<ViewTransition enter/exit={{ 'nav-forward': …, 'nav-back': …, default: 'none' }}>` va en cada `page.tsx`, no en el layout (los layouts persisten y no disparan entrada/salida).
- Lo viejo sale rápido (150 ms) y lo nuevo entra más suave (210 ms de fade con 400 ms de movimiento, retrasado lo que dura la salida). Desplazamiento corto (40–60 px).

## Integración con GSAP y Lenis

- Al terminar la navegación: `lenis.scrollTo(0, { immediate: true })` (o respeta el ancla), luego `ScrollTrigger.refresh()` y recién ahí las entradas de la página (`playHeroEntrance`).
- Las entradas de GSAP de la página nueva no deben pelear con el morph: el elemento compartido no se anima con GSAP en la entrada.
- Mientras corre una transición nativa no arranques timelines pesadas; espera `document.startViewTransition(...).finished` si las disparas tú.

## Reducir movimiento y soporte

- React no mira `prefers-reduced-motion`: pon duraciones en 0 en `@media (prefers-reduced-motion: reduce)` para `::view-transition-*` o pasa `default="none"`.
- Sin soporte del navegador la navegación es un corte normal: la página siempre debe verse bien si la transición no corre.
- Prueba: doble clic rápido, volver atrás, enlaces a anclas, build de producción con prefetch, conexión lenta.

## Dentro de la misma página

- Filtros o pestañas que reordenan tarjetas: Flip (`getState` → cambiar el DOM → `Flip.from(state, { absolute: true, stagger: 0.03, onEnter, onLeave })`).
- Acordeones: altura 0 → `auto` con GSAP (`height: 'auto'`) o CSS `interpolate-size: allow-keywords`.
