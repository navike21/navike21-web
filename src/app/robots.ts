import { SITE_ORIGIN } from '@modules/site'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: new URL('/sitemap.xml', SITE_ORIGIN).href,
  }
}
