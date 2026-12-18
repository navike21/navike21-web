import type { ReactNode } from 'react'

import { cx } from '../../lib/cx'

export type EyebrowTone = 'dark' | 'light'

type EyebrowProps = {
  readonly children: ReactNode
  /** The background it sits on: cyan on night, deep cyan on light gray. */
  readonly tone?: EyebrowTone
  readonly className?: string
}

const TONE_CLASSES: Record<EyebrowTone, string> = {
  dark: 'text-cyan-300',
  light: 'text-cyan-700',
}

/** Short label above a title: a brand bar and a line in Fira Code. */
export const Eyebrow = ({
  children,
  tone = 'dark',
  className,
}: EyebrowProps) => (
  <p
    className={cx(
      'flex items-center gap-3 font-mono text-label font-medium uppercase',
      TONE_CLASSES[tone],
      className,
    )}
  >
    <span aria-hidden="true" className="h-0.5 w-6 shrink-0 bg-gradient-brand" />
    {children}
  </p>
)
