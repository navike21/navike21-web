# Biblioteca de componentes

Componentes compartidos de navike21, ordenados con Atomic design. Los diseños viven en Figma, archivo "navike21 · Gestor de contenido", página "04 · Biblioteca · propuesta" (marcos de revisión) y "Recursos · Componentes" (componentes v2).

## Capas

| Carpeta      | Qué va                                              | Puede importar              |
| ------------ | --------------------------------------------------- | --------------------------- |
| `atoms/`     | Piezas mínimas: botón, ícono, interruptor, casilla  | `atoms`, `lib`              |
| `molecules/` | Piezas que combinan átomos: campo, select, pestañas | `atoms`, `molecules`, `lib` |
| `organisms/` | Bloques completos: modal, confirmación, avisos      | lo anterior                 |
| `templates/` | Esqueletos de página sin datos                      | lo anterior                 |
| `lib/`       | Ayudas sin interfaz: `cx()`, estado de formularios  | nada de arriba              |

## Reglas

1. Nada aquí importa de `@modules`. Lo que conoce el negocio (por ejemplo, el selector de medios) vive en el módulo y usa estos componentes.
2. Los módulos y las rutas importan solo de `@shared/ui`, nunca de una ruta interna.
3. Cada componente tiene su carpeta: `Componente.tsx`, `componente.styles.ts` si tiene variantes, `Componente.test.tsx` e `index.ts`.
4. Variantes con mapas tipados de clases de Tailwind; estados con `hover:`, `active:`, `focus-visible:`, `disabled:`, `aria-*:` y `motion-reduce:`.
5. Hover y foco se dibujan dentro del control. Nada de sombras ni anillos por fuera, porque se cortan en tablas y modales. La única sombra es la del modal, que flota sobre el velo.
6. Los tokens están en `src/shared/styles/theme.css` y llevan el mismo nombre en las variables de Figma.

Oxlint vigila las reglas 1, 2, el orden de las capas y prohíbe el `<select>` nativo (`.oxlintrc.json`). Para botones, usa `Button` o `IconButton`; los únicos `<button>` escritos a mano son tarjetas que se eligen (selector de medios, zona de soltar).

## Avisos

Monta `<Toaster />` una vez por layout y lanza avisos desde cualquier componente de cliente con `toast.success()`, `toast.error()`, `toast.warning()` o `toast.info()`. Éxito e info se cierran solos a los 5 s (pausa con hover o foco); error y advertencia esperan a que los cierres. Los errores de un formulario siguen en línea con `Alert`, junto al campo.
