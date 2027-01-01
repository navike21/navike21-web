export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonStyleOptions = {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
}

/*
 * The button never moves or changes size: every effect is drawn inside it
 * (fills, colour, the sheen, inset shadows, an inside outline) and its
 * border is always there, only changing colour, so hover, focus and press
 * cause no jump and nothing gets clipped in tables, modals or lists.
 * Hover and press only apply while enabled.
 */
const BASE_CLASSES = [
  'relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border font-semibold whitespace-nowrap',
  'cursor-pointer transition duration-(--duration-slow) ease-out-soft',
  'not-disabled:active:duration-(--duration-fast)',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
  'disabled:cursor-not-allowed aria-busy:cursor-progress',
  'motion-reduce:transition-colors',
].join(' ')

/** The light streak that crosses the primary button on hover. */
const SHEEN_CLASSES =
  'after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:-translate-x-full after:bg-sheen after:transition-transform after:duration-(--duration-sheen) after:ease-in-out-soft not-disabled:hover:after:translate-x-full focus-visible:after:translate-x-full motion-reduce:after:hidden'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: `border-transparent bg-gradient-button text-content-primary inset-shadow-highlight not-disabled:hover:border-white/30 not-disabled:hover:brightness-115 focus-visible:brightness-115 not-disabled:active:brightness-90 not-disabled:active:inset-shadow-pressed focus-visible:inset-shadow-[0_0_0_4px_var(--color-night-950)] disabled:bg-none disabled:bg-surface-elevated disabled:text-content-primary/40 disabled:inset-shadow-none ${SHEEN_CLASSES}`,
  secondary:
    'border-line-strong text-content-primary not-disabled:hover:border-white/40 not-disabled:hover:bg-state-hover not-disabled:active:bg-state-pressed focus-visible:bg-cyan-300/8 disabled:border-line-subtle disabled:text-content-primary/40',
  ghost:
    'border-transparent text-content-secondary not-disabled:hover:bg-state-hover not-disabled:hover:text-content-primary not-disabled:active:bg-state-pressed focus-visible:bg-cyan-300/8 focus-visible:text-content-primary disabled:text-content-primary/40',
  danger:
    'border-transparent bg-status-error-soft text-status-error not-disabled:hover:border-status-error/50 not-disabled:hover:bg-status-error/22 not-disabled:active:bg-status-error/30 disabled:bg-status-error/6 disabled:text-status-error/40',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-admin-small',
  md: 'h-10 px-5 text-admin-body',
  lg: 'h-14 px-8 text-body',
}

export const buttonStyles = ({
  variant = 'primary',
  size = 'md',
}: ButtonStyleOptions = {}): string =>
  [BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size]].join(' ')
