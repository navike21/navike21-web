import 'server-only'
import { BlobNotFoundError, del, head } from '@vercel/blob'

import type { BlobStorage } from '../domain/mediaPorts'

export const createVercelBlobStorage = (token: string): BlobStorage => ({
  async find(url) {
    try {
      const blob = await head(url, { token })
      return {
        url: blob.url,
        pathname: blob.pathname,
        contentType: blob.contentType,
        sizeBytes: blob.size,
      }
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null
      throw error
    }
  },
  async remove(url) {
    await del(url, { token })
  },
  async readText(url) {
    const response = await fetch(url, { cache: 'no-store' })
    return response.ok ? response.text() : null
  },
})

/** Accepts only https files served from our own store. */
export const createBlobUrlCheck =
  (publicHost: string) =>
  (url: string): boolean => {
    if (!URL.canParse(url)) return false
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.host === publicHost
  }
