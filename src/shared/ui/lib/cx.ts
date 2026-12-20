type ClassValue = string | false | null | undefined

/** Joins class names, skipping the empty ones: cx('a', isOn && 'b'). */
export const cx = (...values: readonly ClassValue[]): string =>
  values.filter(Boolean).join(' ')
