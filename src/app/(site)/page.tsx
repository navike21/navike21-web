import { loadPublicClients } from '@modules/clients'
import { ContactForm } from '@modules/contact/client'
import { HomeProjectsSection, loadHomeProjects } from '@modules/projects'
import { HomeServicesSection, loadServiceLinks } from '@modules/services'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  ContactSection,
  HomeScreen,
  organizationJsonLd,
  PRIVACY_POLICY_PATH,
  serializeJsonLd,
  SiteFooter,
  SiteHeader,
  SITE_ORIGIN,
  whatsappUrl,
} from '@modules/site'
import { loadClosingSection, loadHomeTexts } from '@modules/texts'
import type { Metadata } from 'next'

/*
 * While the site is in coming soon, / shows the countdown through a rewrite
 * in src/proxy.ts. This page is what / shows once the site is open.
 */
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

/** Chapter numbers of the eyebrows, skipping Proyectos while it is hidden. */
const chapterNumbers = (withProjects: boolean) => {
  const order = [
    'manifesto',
    'services',
    'process',
    ...(withProjects ? ['projects'] : []),
    'trust',
    'spot',
    'story',
  ]
  return (chapter: string): string =>
    String(order.indexOf(chapter) + 2).padStart(2, '0')
}

export default async function HomePage() {
  const [texts, projects, clients, closing, settings] = await Promise.all([
    loadHomeTexts(),
    loadHomeProjects(),
    loadPublicClients(),
    loadClosingSection(),
    loadPublicSiteSettings(),
  ])
  const number = chapterNumbers(projects.length > 0)

  return (
    <>
      <SiteHeader />
      <main>
        <script
          type="application/ld+json"
          // Static data built here and escaped, never user input.
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(organizationJsonLd(SITE_ORIGIN, settings)),
          }}
        />
        <HomeScreen
          hero={texts.hero}
          manifesto={{ number: number('manifesto'), ...texts.manifesto }}
          services={
            <HomeServicesSection
              number={number('services')}
              title={texts.sections.services}
            />
          }
          process={{
            number: number('process'),
            title: texts.sections.process,
            steps: texts.steps,
          }}
          projects={
            <HomeProjectsSection
              number={number('projects')}
              title={texts.sections.projects}
              cards={projects}
            />
          }
          trust={{ number: number('trust'), stats: texts.stats }}
          clients={clients}
          spot={{ number: number('spot') }}
          story={{ number: number('story'), ...texts.story }}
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
