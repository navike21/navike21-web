type ChipStyleOptions = {
  readonly selected?: boolean
}

const BASE_CLASSES = [
  'inline-flex h-11 shrink-0 items-center rounded-full border px-4.5 text-note font-medium whitespace-nowrap',
  'transition duration-(--duration-base) ease-out-soft',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
].join(' ')

const SELECTED_CLASSES =
  'border-transparent bg-gradient-button text-content-primary inset-shadow-highlight'

const IDLE_CLASSES =
  'border-white/22 text-content-primary/80 hover:border-white/40 hover:bg-state-hover hover:text-content-primary'

/** Pill used for filters and quick choices, as a link or a button. */
export const chipStyles = ({
  selected = false,
}: ChipStyleOptions = {}): string =>
  `${BASE_CLASSES} ${selected ? SELECTED_CLASSES : IDLE_CLASSES}`
