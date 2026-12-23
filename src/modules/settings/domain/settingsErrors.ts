import type { SettingsProblems } from './siteSettings'

export type SettingsError =
  | { readonly code: 'FORBIDDEN' }
  | { readonly code: 'UNTIL_IN_PAST' }
  | { readonly code: 'INVALID'; readonly problems: SettingsProblems }
  | { readonly code: 'MEDIA_NOT_FOUND' }
