export type ContactError =
  | { readonly code: 'MESSAGE_NOT_FOUND' }
  | { readonly code: 'TOO_MANY_MESSAGES' }
