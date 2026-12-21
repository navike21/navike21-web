import { readAppEnv } from '@shared/infrastructure/config'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const { publicUrl } = readAppEnv()
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/admin' },
    sitemap: new URL('/sitemap.xml', publicUrl).href,
  }
}
