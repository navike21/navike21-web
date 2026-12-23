export type ServiceError =
  | { readonly code: 'SERVICE_NOT_FOUND' }
  | { readonly code: 'SLUG_TAKEN' }
  | { readonly code: 'MEDIA_NOT_FOUND' }
  | { readonly code: 'KEY_POINTS_COUNT' }
