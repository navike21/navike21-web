import { PRIVACY_POLICY_PATH, SITE_ORIGIN } from '@modules/site'
import type { MetadataRoute } from 'next'

/**
 * Pages Google may index while the coming soon page is up. At the launch
 * (1 Mar 2027) this list grows with every public page, case and article.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: new URL('/', SITE_ORIGIN).href,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: new URL(PRIVACY_POLICY_PATH, SITE_ORIGIN).href,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}
