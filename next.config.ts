import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

/** Short link to the sales deck, the PDF exported from Figma. */
const SALES_DECK_PATH = '/presentacion'
const SALES_DECK_FILE = '/docs/navike21-presentacion.pdf'

/**
 * Out of search results: the deck goes to prospects by link only, and the
 * content manager is private. Google has to crawl these to see the header,
 * so robots.txt does not block them.
 */
const noIndex = { key: 'X-Robots-Tag', value: 'noindex, nofollow' }

/** Previews (develop.navike21.com included) and local runs stay out of search. */
const isProduction = process.env['VERCEL_ENV'] === 'production'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: true,
  images: {
    // 90 is for full screen photos, where 75 shows blocks in dark areas.
    qualities: [75, 90],
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      ...(isProduction ? [] : [{ source: '/:path*', headers: [noIndex] }]),
      {
        source: SALES_DECK_PATH,
        headers: [
          noIndex,
          {
            key: 'Content-Disposition',
            value: 'inline; filename="navike21-presentacion.pdf"',
          },
        ],
      },
      { source: '/docs/:path*', headers: [noIndex] },
      { source: '/admin', headers: [noIndex] },
      { source: '/admin/:path*', headers: [noIndex] },
    ]
  },
  // Until the PDF is in public/docs, the link answers with the 404 page.
  async rewrites() {
    return [{ source: SALES_DECK_PATH, destination: SALES_DECK_FILE }]
  },
}

export default nextConfig
