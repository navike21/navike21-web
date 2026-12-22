import { SITE_ORIGIN } from '@modules/site'
import type { MetadataRoute } from 'next'

/**
 * The content manager is not blocked here on purpose: Google must reach it to
 * read its noindex header and tag, or a blocked URL can still be listed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', SITE_ORIGIN).href,
  }
}
