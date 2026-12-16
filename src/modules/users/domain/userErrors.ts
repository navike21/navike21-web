export type UserError =
  | { readonly code: 'FORBIDDEN' }
  | { readonly code: 'USER_NOT_FOUND' }
  | { readonly code: 'EMAIL_TAKEN' }
  | { readonly code: 'CANNOT_CHANGE_OWN_ROLE' }
  | { readonly code: 'CANNOT_DEACTIVATE_SELF' }
  | { readonly code: 'LAST_ADMIN' }
  | { readonly code: 'NOT_INVITED' }
  | { readonly code: 'INVITATION_NOT_SENT' }
