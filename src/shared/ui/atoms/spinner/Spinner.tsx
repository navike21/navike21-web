import { cx } from '../../lib/cx'

type SpinnerProps = {
  readonly size?: number
  readonly className?: string
}

/** Loading ring. Decorative: the busy state is announced by its container. */
export const Spinner = ({ size = 16, className }: SpinnerProps) => (
  <svg
    viewBox="0 0 16 16"
    width={size}
    height={size}
    fill="none"
    aria-hidden="true"
    data-testid="spinner"
    className={cx(
      'shrink-0 animate-spin-fast motion-reduce:animate-[spin_1.6s_linear_infinite]',
      className,
    )}
  >
    <circle
      cx="8"
      cy="8"
      r="6.5"
      stroke="currentColor"
      strokeOpacity="0.22"
      strokeWidth="2"
    />
    <path
      d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
)
