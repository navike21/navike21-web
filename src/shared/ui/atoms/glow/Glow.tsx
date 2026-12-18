import { cx } from '../../lib/cx'

export type GlowColor = 'cyan' | 'violet'

type GlowProps = {
  readonly color?: GlowColor
  /** Size and position, for example "-top-40 -right-40 size-[640px]". */
  readonly className?: string
}

const COLOR_CLASSES: Record<GlowColor, string> = {
  cyan: 'bg-[radial-gradient(closest-side,rgb(23_202_221/0.28),transparent)]',
  violet: 'bg-[radial-gradient(closest-side,rgb(57_41_179/0.45),transparent)]',
}

/** Soft light behind dark sections. Purely decorative. */
export const Glow = ({ color = 'cyan', className }: GlowProps) => (
  <span
    aria-hidden="true"
    className={cx(
      'pointer-events-none absolute -z-10 rounded-full blur-2xl',
      COLOR_CLASSES[color],
      className,
    )}
  />
)
