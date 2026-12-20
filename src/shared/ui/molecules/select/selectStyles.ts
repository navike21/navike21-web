/*
 * Same shape as the text fields. Focus, open and error draw a 2 px border
 * inside the control (border + inset ring), never a halo outside it.
 */
export const triggerClassName = [
  'group flex h-11 w-full items-center gap-2 rounded-field border border-line-subtle bg-surface-field pr-3 pl-4 text-left text-admin-body text-content-primary',
  'transition duration-(--duration-base) ease-out-soft',
  'not-disabled:hover:border-white/18 not-disabled:hover:bg-surface-field-hover',
  'focus-visible:border-line-focus focus-visible:inset-ring-1 focus-visible:inset-ring-line-focus focus-visible:outline-none',
  'aria-expanded:border-line-focus aria-expanded:bg-surface-field-hover aria-expanded:inset-ring-1 aria-expanded:inset-ring-line-focus',
  'aria-invalid:border-status-error aria-invalid:inset-ring-1 aria-invalid:inset-ring-status-error',
  'disabled:cursor-not-allowed disabled:bg-surface-panel disabled:text-content-primary/32',
].join(' ')

export const chevronClassName =
  'shrink-0 text-content-tertiary transition duration-(--duration-slow) ease-out-soft group-not-disabled:group-hover:text-content-primary group-aria-expanded:rotate-180 group-aria-expanded:text-content-accent group-aria-invalid:text-status-error motion-reduce:transition-none'

export const listClassName =
  'z-50 max-h-72 overflow-y-auto overscroll-contain rounded-field border border-line-subtle bg-surface-panel p-1.5 shadow-modal inset-shadow-highlight animate-listbox-in motion-reduce:animate-none'

export const optionClassName = [
  'flex h-10 cursor-pointer items-center gap-2.5 rounded-control px-3 text-admin-body text-content-secondary pointer-coarse:h-11',
  'transition-colors duration-(--duration-fast)',
  'data-active:bg-surface-selection data-active:not-aria-selected:text-content-primary',
  'aria-selected:font-medium aria-selected:text-content-accent',
  'aria-disabled:cursor-not-allowed aria-disabled:text-content-primary/32',
].join(' ')
