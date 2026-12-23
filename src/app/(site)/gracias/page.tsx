import { loadPublicSiteSettings } from '@modules/settings'
import { SiteHeader, ThanksScreen, whatsappUrl } from '@modules/site'
import { loadContactTexts } from '@modules/texts'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Gracias',
  robots: { index: false },
}

export default async function ThanksPage() {
  const [texts, settings] = await Promise.all([
    loadContactTexts(),
    loadPublicSiteSettings(),
  ])
  return (
    <>
      <SiteHeader contactHref="/contacto" />
      <main>
        <ThanksScreen
          title={texts.thanks.title}
          text={texts.thanks.text}
          whatsappHref={whatsappUrl(settings.whatsappNumber)}
        />
      </main>
    </>
  )
}
