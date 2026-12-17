type OptionLike = {
  readonly label: string
  readonly disabled?: boolean | undefined
}

/** First enabled option from `start`, walking by `step` (1 or -1); -1 if none. */
export const findEnabled = (
  options: readonly OptionLike[],
  start: number,
  step: 1 | -1,
): number => {
  for (let index = start; index >= 0 && index < options.length; index += step) {
    if (!options[index]?.disabled) return index
  }
  return -1
}

export const firstEnabled = (options: readonly OptionLike[]): number =>
  findEnabled(options, 0, 1)

export const lastEnabled = (options: readonly OptionLike[]): number =>
  findEnabled(options, options.length - 1, -1)

/** Next enabled option in the given direction; stays put at the ends. */
export const moveActive = (
  options: readonly OptionLike[],
  active: number,
  step: 1 | -1,
): number => {
  const next = findEnabled(options, active + step, step)
  return next === -1 ? active : next
}

/**
 * Option whose label starts with what the person typed, searching after the
 * active one and wrapping around. A longer query keeps the active option as a
 * candidate, so typing "ti" stays on "Tienda" instead of jumping past it.
 */
export const matchTypeahead = (
  options: readonly OptionLike[],
  query: string,
  active: number,
): number => {
  const needle = query.toLocaleLowerCase('es')
  const start = query.length > 1 ? active : active + 1
  for (let offset = 0; offset < options.length; offset += 1) {
    const index = (start + offset + options.length) % options.length
    const option = options[index]
    if (
      option &&
      !option.disabled &&
      option.label.toLocaleLowerCase('es').startsWith(needle)
    ) {
      return index
    }
  }
  return -1
}
