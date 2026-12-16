export type MissingField = 'title' | 'summary' | 'cover'

export type ProjectError =
  | { readonly code: 'PROJECT_NOT_FOUND' }
  | { readonly code: 'SLUG_TAKEN' }
  | { readonly code: 'SLUG_LOCKED' }
  | { readonly code: 'MEDIA_NOT_FOUND' }
  | { readonly code: 'INVALID_ORDER' }
  | { readonly code: 'INCOMPLETE'; readonly missing: readonly MissingField[] }
