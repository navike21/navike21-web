import type { FormState } from '@shared/ui'

import type { AuthError } from '../domain/authErrors'

const AUTH_ERROR_MESSAGES: Record<AuthError['code'], string> = {
  INVALID_CREDENTIALS: 'El correo o la contraseña no coinciden.',
  TOO_MANY_ATTEMPTS:
    'Hubo demasiados intentos. Espera 15 minutos y vuelve a intentarlo.',
  WEAK_PASSWORD: 'Usa una contraseña de al menos 12 caracteres.',
  INVALID_TOKEN: 'El enlace venció o ya se usó. Pide uno nuevo para continuar.',
  WRONG_PASSWORD: 'Tu contraseña actual no coincide.',
  EMAIL_TAKEN: 'Ese correo ya lo usa otra cuenta del gestor.',
  SESSION_NOT_FOUND: 'Esa sesión ya estaba cerrada.',
}

export const errorState = (error: AuthError): FormState => ({
  status: 'error',
  message: AUTH_ERROR_MESSAGES[error.code],
})
