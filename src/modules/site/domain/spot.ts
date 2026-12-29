/** "Ya estamos en línea", the launch video of navike21.com, from public/video. */
export const SPOT = {
  path: '/ya-estamos-en-linea',
  title: 'Ya estamos en línea',
  description:
    'navike21 empieza el 2027 en línea: tiendas que venden en línea, equipos que trabajan ordenados y marcas que se entienden a la primera. Las personas del video fueron generadas con IA.',
  videoUrl: '/video/navike21-ya-estamos-en-linea.mp4',
  posterUrl: '/video/navike21-ya-estamos-en-linea.jpg',
  /** What appears on screen, as captions; the spot has music and no voice. */
  captionsUrl: '/video/navike21-ya-estamos-en-linea.es.vtt',
  width: 1920,
  height: 1080,
  posterWidth: 1280,
  posterHeight: 720,
  /** ISO 8601, as schema.org asks. */
  duration: 'PT20S',
  /** The launch: 1 Jan 2027, 00:00 in Lima. */
  uploadDate: '2027-01-01T00:00:00-05:00',
} as const

/** What the video shows, in its order, for people who can't play it. */
export const SPOT_SCENES = [
  { label: 'Web y e-commerce', text: 'Que tu tienda venda en línea.' },
  { label: 'Software y apps', text: 'Que tu equipo trabaje ordenado.' },
  {
    label: 'Diseño UX/UI y marca',
    text: 'Que tu marca se entienda a la primera.',
  },
] as const

/**
 * schema.org VideoObject, so Google can show the video in its results.
 * Google indexes it on the page where the video is the main content.
 */
export const spotVideoJsonLd = (siteUrl: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: SPOT.title,
  description: SPOT.description,
  thumbnailUrl: [new URL(SPOT.posterUrl, siteUrl).href],
  uploadDate: SPOT.uploadDate,
  duration: SPOT.duration,
  contentUrl: new URL(SPOT.videoUrl, siteUrl).href,
  inLanguage: 'es-PE',
  publisher: {
    '@type': 'Organization',
    name: 'navike21',
    logo: { '@type': 'ImageObject', url: new URL('/apple-icon', siteUrl).href },
  },
})
