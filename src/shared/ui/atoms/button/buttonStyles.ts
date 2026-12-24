export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonStyleOptions = {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
}

/** The trailing arrow slides forward on hover and focus, like the site's links. */
const ARROW_CLASSES =
  '[&_[data-icon=arrow-right]]:transition-transform [&_[data-icon=arrow-right]]:duration-(--duration-slow) [&_[data-icon=arrow-right]]:ease-out-soft not-disabled:hover:[&_[data-icon=arrow-right]]:translate-x-1 focus-visible:[&_[data-icon=arrow-right]]:translate-x-1 motion-reduce:[&_[data-icon=arrow-right]]:transform-none'

/*
 * Every effect is drawn inside the button (fills, inset shadows, an inside
 * outline), so nothing gets clipped in tables, modals or scrolling lists.
 * Hover and press only apply while enabled; reduced motion drops the
 * movement and keeps the colour changes.
 */
const BASE_CLASSES = [
  'relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border border-transparent font-semibold whitespace-nowrap',
  'cursor-pointer transition duration-(--duration-slow) ease-out-soft',
  'not-disabled:hover:-translate-y-0.5 focus-visible:-translate-y-0.5',
  'not-disabled:active:translate-y-0 not-disabled:active:scale-[0.97] not-disabled:active:duration-(--duration-fast)',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
  'disabled:cursor-not-allowed aria-busy:cursor-progress',
  'motion-reduce:transform-none motion-reduce:transition-colors',
  ARROW_CLASSES,
].join(' ')

/** The light streak that crosses the primary button on hover. */
const SHEEN_CLASSES =
  'after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:-translate-x-full after:bg-sheen after:transition-transform after:duration-(--duration-sheen) after:ease-in-out-soft not-disabled:hover:after:translate-x-full focus-visible:after:translate-x-full motion-reduce:after:hidden'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: `bg-gradient-button text-content-primary inset-shadow-highlight not-disabled:hover:border-white/30 not-disabled:hover:brightness-115 not-disabled:hover:shadow-[0_10px_30px_-12px_var(--color-cyan-300)] focus-visible:brightness-115 not-disabled:active:brightness-90 not-disabled:active:inset-shadow-pressed focus-visible:inset-shadow-[0_0_0_4px_var(--color-night-950)] disabled:bg-none disabled:bg-surface-elevated disabled:text-content-primary/40 disabled:inset-shadow-none ${SHEEN_CLASSES}`,
  secondary:
    'border-line-strong text-content-primary not-disabled:hover:border-white/40 not-disabled:hover:bg-state-hover not-disabled:active:bg-state-pressed focus-visible:bg-cyan-300/8 disabled:border-line-subtle disabled:text-content-primary/40',
  ghost:
    'text-content-secondary not-disabled:hover:bg-state-hover not-disabled:hover:text-content-primary not-disabled:active:bg-state-pressed focus-visible:bg-cyan-300/8 focus-visible:text-content-primary disabled:text-content-primary/40',
  danger:
    'bg-status-error-soft text-status-error not-disabled:hover:border-status-error/50 not-disabled:hover:bg-status-error/22 not-disabled:active:bg-status-error/30 disabled:bg-status-error/6 disabled:text-status-error/40',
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
