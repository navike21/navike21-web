import { ContactForm } from '@modules/contact/client'
import { loadServiceLinks } from '@modules/services'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  ContactSection,
  PRIVACY_POLICY_PATH,
  serializeJsonLd,
  SiteFooter,
  SiteHeader,
  SITE_OPEN_GRAPH,
  SITE_ORIGIN,
  SPOT,
  SpotScreen,
  spotVideoJsonLd,
  whatsappUrl,
} from '@modules/site'
import { loadClosingSection } from '@modules/texts'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: SPOT.title,
  description: SPOT.description,
  alternates: { canonical: SPOT.path },
  openGraph: {
    ...SITE_OPEN_GRAPH,
    type: 'video.other',
    title: SPOT.title,
    description: SPOT.description,
    url: SPOT.path,
    images: [
      {
        url: SPOT.posterUrl,
        width: SPOT.posterWidth,
        height: SPOT.posterHeight,
        alt: 'Escena del video: una pastelera revisa un pedido en su teléfono. Persona generada con IA.',
      },
    ],
    videos: [
      {
        url: SPOT.videoUrl,
        width: SPOT.width,
        height: SPOT.height,
        type: 'video/mp4',
      },
    ],
  },
}

export default async function LaunchVideoPage() {
  const [closing, settings] = await Promise.all([
    loadClosingSection(),
    loadPublicSiteSettings(),
  ])
  return (
    <>
      <SiteHeader />
      <main>
        <script
          type="application/ld+json"
          // Static data built here and escaped, never user input.
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(spotVideoJsonLd(SITE_ORIGIN)),
          }}
        />
        <SpotScreen
          closing={
            <ContactSection texts={closing}>
              <ContactForm
                whatsappHref={whatsappUrl(settings.whatsappNumber)}
                privacyHref={PRIVACY_POLICY_PATH}
              />
            </ContactSection>
          }
        />
      </main>
      <SiteFooter services={await loadServiceLinks()} />
    </>
  )
}
