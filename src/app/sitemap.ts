import { blogHrefs } from '@modules/blog'
import { loadHomeProjects } from '@modules/projects'
import { loadServiceLinks } from '@modules/services'
import { sitemapEntries } from '@modules/site'
import { hasLaunched } from '@shared/infrastructure/config'
import type { MetadataRoute } from 'next'
import { connection } from 'next/server'

/** A missing list only shortens the sitemap; it never breaks it. */
const hrefsOf = async (
  load: () => Promise<readonly { readonly href: string }[]>,
): Promise<string[]> => {
  try {
    return (await load()).map(({ href }) => href)
  } catch {
    return []
  }
}

/**
 * Pages Google may index: the countdown and the privacy policy until the
 * launch (1 Jan 2027), then every public page, service and case.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Read on each request, so the list grows at the launch without a deploy.
  await connection()
  const launched = hasLaunched(new Date())
  const [services, projects] = launched
    ? await Promise.all([hrefsOf(loadServiceLinks), hrefsOf(loadHomeProjects)])
    : [[], []]
  return [
    ...sitemapEntries(launched, { services, projects, blog: blogHrefs() }),
  ]
}
