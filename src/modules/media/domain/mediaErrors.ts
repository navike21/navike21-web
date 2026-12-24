export type MediaError =
  | { readonly code: 'MEDIA_NOT_FOUND' }
  | { readonly code: 'UNSUPPORTED_TYPE' }
  | { readonly code: 'TOO_LARGE' }
  | { readonly code: 'UPLOAD_NOT_FOUND' }
  | { readonly code: 'UNSAFE_SVG' }
  | { readonly code: 'IN_USE'; readonly references: number }
