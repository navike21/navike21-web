# Texto y números

## SplitText (GSAP 3.13+)

- `SplitText.create(el, { type: 'lines,words', mask: 'lines', autoSplit: true, onSplit(self) { return gsap.from(self.lines, {...}) } })`.
- `autoSplit` vuelve a partir el texto cuando cargan las fuentes o cambia el ancho; por eso la animación se crea **dentro de `onSplit` y se devuelve**, así SplitText la revierte y conserva su avance.
- `mask: 'lines'` envuelve cada línea en un recorte: el clásico "la línea sube desde abajo". Solo un tipo de máscara a la vez (`split.masks`).
- `aria: 'auto'` (por defecto) pone `aria-label` en el padre y `aria-hidden` en los trozos; con enlaces dentro usa `aria: 'none'` y una copia solo para lector de pantalla.
- `propIndex: true` da `--word: n` para escalonar con CSS.
- Parte solo lo que animas (`'lines'` si no animas letras). Llama `revert()` al terminar si el texto no vuelve a animarse.
- Evita `text-wrap: balance` en textos partidos; considera `font-kerning: none` para letras sueltas.
- No sirve para `<text>` de SVG.

## Patrones de texto

| Patrón                           | Cómo                                                                                | En navike21                                             |
| -------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Línea sube con máscara           | `mask:'lines'`, `yPercent:100 → 0`, stagger 0.08–0.12, `expo.out`                   | Títulos de portada (`data-intro="word"`)                |
| Palabras se encienden con scroll | opacidad 0.15 → 1 por palabra con `scrub`, ida y vuelta                             | `LightUpWords` (manifiesto, títulos sobre fondo oscuro) |
| Descifrado (scramble)            | ScrambleText con `chars: 'upperCase'`, 0.6–1 s, a la vez que un `clip-path` se abre | Kicker o cifras de un caso                              |
| Texto que rueda en hover         | dos copias apiladas, la de arriba sale con `yPercent:-100` y la otra entra          | Enlaces del menú                                        |
| Texto en carril horizontal       | `containerAnimation` de ScrollTrigger sobre el carril                               | `HorizontalLane`                                        |
| Tipografía cinética de portada   | timeline de letras con `rotationX`, `yPercent`, stagger `from:'center'`             | Solo una por página                                     |

Para que el layout no salte: reserva el ancho final (texto final escrito y animado desde opacidad, o ancho fijo) y fija la altura del padre antes de partir.

## Contadores y cifras

- **Dígitos que ruedan**: ya existe `RollingNumber` (celda fija por dígito porque Poppins no tiene cifras tabulares; `clip-path: inset(0)` contiene los dígitos).
- **Conteo que sube** (0 → 40+): tween de un objeto y escribe el texto en `onUpdate`, sin estado de React por frame:

```ts
const counter = { value: 0 }
gsap.to(counter, {
  value: 40,
  duration: 1.6,
  ease: 'power2.out',
  snap: { value: 1 },
  scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  onUpdate: () => {
    el.textContent = `${counter.value}+`
  },
})
```

- El número final debe estar en el HTML (SEO y lector de pantalla). Pon el valor animado en un `span aria-hidden` y el real en `sr-only`, o anima desde 0 solo visualmente.
- Fija el ancho (`min-width` en `ch` o celdas) para que la línea no baile mientras cuenta.
- Con reducir movimiento: muestra el número final directo.
