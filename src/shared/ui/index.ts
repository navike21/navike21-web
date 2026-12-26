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
export { Checkbox } from './atoms/checkbox'
export { chipStyles } from './atoms/chip'
export { Eyebrow } from './atoms/eyebrow'
export type { EyebrowTone } from './atoms/eyebrow'
export { Glow } from './atoms/glow'
export type { GlowColor } from './atoms/glow'
export { ArrowLabel } from './atoms/arrow-label'
export * from './atoms/icon'
export { IconButton } from './atoms/icon-button'
export type { IconButtonSize, IconButtonVariant } from './atoms/icon-button'
export { Isotype, Logo } from './atoms/logo'
export { Spinner } from './atoms/spinner'
export { StatusChip } from './atoms/status-chip'
export type { StatusTone } from './atoms/status-chip'
export { Switch } from './atoms/switch'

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
export { CardHeader, cardClassName, TextField } from './molecules/editor-card'
export { EmptyState } from './molecules/empty-state'
export { OrderControls } from './molecules/order-controls'
export { PageTabs } from './molecules/page-tabs'
export type { PageTab } from './molecules/page-tabs'
export { Select } from './molecules/select'
export type { SelectOption } from './molecules/select'
export { SettingsSection } from './molecules/settings-section'
export { SubmitButton } from './molecules/submit-button'
export { Tabs } from './molecules/tabs'
export type { TabItem } from './molecules/tabs'

// Organisms
export { ConfirmDialog, DeleteButton, Dialog } from './organisms/dialog'
export type { DialogSize, DialogTone } from './organisms/dialog'
export { clearToasts, dismissToast, toast, Toaster } from './organisms/toaster'
export type { ToastTone } from './organisms/toaster'

// Helpers
export {
  cx,
  FINE_POINTER,
  gsap,
  IDLE_FORM_STATE,
  MOTION_OK,
  motionAllowed,
  PageTransition,
  ScrollTrigger,
  LANDING_TEXT,
  LANDING_VEIL,
  SharedElement,
  sharedName,
  StillHeader,
  useGSAP,
  useReorder,
} from './lib'
export type { FormState, SharedKind } from './lib'
