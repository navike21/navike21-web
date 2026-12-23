import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { readSiteSettings } from '@modules/settings'
import { connection } from 'next/server'

export const alt =
  'navike21: estamos construyendo la nueva web. Abrimos el lunes 1 de marzo de 2027.'

export const size = { width: 1200, height: 630 }

/** navike21's own image; one chosen in Ajustes says its real type when served. */
export const contentType = 'image/jpeg'

const DEFAULT_IMAGE = join(
  process.cwd(),
  'src/modules/site/presentation/compartir-navike21.jpg',
)

/** Five minutes: a new image in Ajustes reaches previews soon after saving. */
const CACHE = 'public, max-age=300, s-maxage=300'

/**
 * The image seen when a link is shared: the one chosen in Ajustes → SEO por
 * defecto, or navike21's own while there is none. Pages with their own
 * image (a service, a project) set it in their metadata.
 */
export default async function OpenGraphImage() {
  await connection()
  const { shareImage } = await readSiteSettings()
  if (shareImage) {
    const saved = await fetch(shareImage.url).catch(() => null)
    if (saved?.ok && saved.body) {
      return new Response(saved.body, {
        headers: {
          'content-type': saved.headers.get('content-type') ?? 'image/jpeg',
          'cache-control': CACHE,
        },
      })
    }
  }
  return new Response(new Uint8Array(await readFile(DEFAULT_IMAGE)), {
    headers: { 'content-type': 'image/jpeg', 'cache-control': CACHE },
  })
}
