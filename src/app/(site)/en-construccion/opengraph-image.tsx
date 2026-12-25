import { shareImageResponse } from '../shareImageResponse'

export const alt =
  'navike21: estamos construyendo la nueva web. Abrimos el viernes 1 de enero de 2027.'

export const size = { width: 1200, height: 630 }

/** navike21's own image; one chosen in Ajustes says its real type when served. */
export const contentType = 'image/jpeg'

export default function OpenGraphImage() {
  return shareImageResponse()
}
