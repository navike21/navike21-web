export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'lg'

type ButtonStyleOptions = {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
}

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-shadow disabled:cursor-not-allowed disabled:opacity-50'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-button text-content-primary hover:shadow-glow',
  secondary:
    'border border-line-strong text-content-primary hover:border-content-primary',
  ghost: 'text-content-secondary hover:text-content-primary',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-10 px-5 text-admin-body',
  lg: 'h-14 px-8 text-body',
}

export const buttonStyles = ({
  variant = 'primary',
  size = 'md',
}: ButtonStyleOptions = {}): string =>
  [BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size]].join(' ')
