export type AuthError =
  | { readonly code: 'INVALID_CREDENTIALS' }
  | { readonly code: 'TOO_MANY_ATTEMPTS' }
  | { readonly code: 'WEAK_PASSWORD' }
  | { readonly code: 'INVALID_TOKEN' }
  | { readonly code: 'WRONG_PASSWORD' }
  | { readonly code: 'EMAIL_TAKEN' }
  | { readonly code: 'SESSION_NOT_FOUND' }
