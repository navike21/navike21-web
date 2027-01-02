import 'server-only'
import { del } from '@vercel/blob'

import type { VideoStorage } from '../domain/youtubePorts'

type Fetch = typeof fetch

/**
 * Videos wait in the site's Blob store under a random name, only until
 * YouTube has them: every path that ends an upload deletes the file.
 */
export const createBlobVideoStorage = (options: {
  readonly token: string
  readonly publicHost: string
  readonly fetcher?: Fetch
}): VideoStorage => {
  const fetcher = options.fetcher ?? fetch
  const isOwnFile = (url: string): boolean => {
    if (!URL.canParse(url)) return false
    const parsed = new URL(url)
    return (
      parsed.protocol === 'https:' &&
      parsed.host === options.publicHost &&
      parsed.pathname.startsWith('/youtube/')
    )
  }
  return {
    isOwnFile,
    async read(url) {
      if (!isOwnFile(url)) return null
      const response = await fetcher(url, { cache: 'no-store' })
      if (!response.ok) return null
      return new Uint8Array(await response.arrayBuffer())
    },
    async remove(url) {
      if (isOwnFile(url)) await del(url, { token: options.token })
    },
  }
}
