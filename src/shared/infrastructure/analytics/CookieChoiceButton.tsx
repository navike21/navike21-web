'use client'

import { Button } from '@shared/ui'

import { resetConsent } from './consent'

/** Lets the visitor answer the cookie notice again, from the privacy policy. */
export const CookieChoiceButton = () => (
  <Button variant="secondary" className="self-start" onClick={resetConsent}>
    Cambiar mi elección de cookies
  </Button>
)
