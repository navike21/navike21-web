export type SettingsError =
  | { readonly code: 'FORBIDDEN' }
  | { readonly code: 'UNTIL_IN_PAST' }
