/*
 * Component library, ordered by Atomic design:
 * atoms → molecules → organisms → templates. A layer only imports from the
 * layers before it, and nothing here imports from @modules.
 * Modules and routes import from '@shared/ui' only.
 */

// Atoms
export { Avatar, getInitials } from './atoms/avatar'
export { Button, buttonStyles } from './atoms/button'
export type { ButtonSize, ButtonVariant } from './atoms/button'
export { chipStyles } from './atoms/chip'
export { Eyebrow } from './atoms/eyebrow'
export type { EyebrowTone } from './atoms/eyebrow'
export { Glow } from './atoms/glow'
export type { GlowColor } from './atoms/glow'
export * from './atoms/icon'
export { IconButton } from './atoms/icon-button'
export type { IconButtonSize, IconButtonVariant } from './atoms/icon-button'
export { Isotype, Logo } from './atoms/logo'
export { Spinner } from './atoms/spinner'
export { StatusChip } from './atoms/status-chip'
export type { StatusTone } from './atoms/status-chip'

// Molecules
export { AccessHeader } from './molecules/access-header'
export { AdminNavLink, AdminNavPlaceholder } from './molecules/admin-nav-link'
export { Alert } from './molecules/alert'
export type { AlertTone } from './molecules/alert'
export {
  describedBy,
  Field,
  inputClassName,
  PasswordInput,
} from './molecules/field'
export { Select } from './molecules/select'
export type { SelectOption } from './molecules/select'
export { SubmitButton } from './molecules/submit-button'

// Helpers
export { cx, IDLE_FORM_STATE } from './lib'
export type { FormState } from './lib'
