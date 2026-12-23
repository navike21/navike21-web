export type ClientError =
  | { readonly code: 'CLIENT_NOT_FOUND' }
  | { readonly code: 'TESTIMONIAL_NOT_FOUND' }
  | { readonly code: 'MEDIA_NOT_FOUND' }
  | { readonly code: 'EMPTY_QUOTE' }
  | { readonly code: 'INVALID_ORDER' }
