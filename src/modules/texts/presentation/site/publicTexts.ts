import 'server-only'
import { connection } from 'next/server'
import { cache } from 'react'

import { loadPageTexts } from '../../application/textUseCases'
import { getTextDeps } from '../../composition'
import {
  splitHighlight,
  type PageTexts,
  type TextPage,
} from '../../domain/pageTexts'

/** A page's texts for the public site. Read on every request. */
const loadPublicPageTexts = cache(
  async (page: TextPage): Promise<PageTexts> => {
    await connection()
    return (await loadPageTexts(getTextDeps(), page)).texts
  },
)

export type ClosingSectionTexts = {
  readonly eyebrow: string
  readonly title: {
    readonly before: string
    readonly word: string
    readonly after: string
  }
  readonly text: string
  readonly formTitle: string
  readonly formNote: string
}

/** The "¿Conversamos?" section at the end of every page, from the Contacto texts. */
export const toClosingSection = (texts: PageTexts): ClosingSectionTexts => ({
  eyebrow: texts['closing.eyebrow'] ?? '',
  title: splitHighlight(
    texts['closing.title'] ?? '',
    texts['closing.highlight'] ?? '',
  ),
  text: texts['closing.text'] ?? '',
  formTitle: texts['closing.formTitle'] ?? '',
  formNote: texts['closing.formNote'] ?? '',
})

export const loadClosingSection = async (): Promise<ClosingSectionTexts> =>
  toClosingSection(await loadPublicPageTexts('contact'))

type CtaTarget = 'projects' | 'services' | 'contact'

const CTA_HREFS: Readonly<
  Record<CtaTarget, '/proyectos' | '/servicios' | '#conversemos'>
> = {
  projects: '/proyectos',
  services: '/servicios',
  contact: '#conversemos',
}

const ctaHref = (target: string | undefined) =>
  CTA_HREFS[target === 'services' || target === 'contact' ? target : 'projects']

/** The steps of «Cómo trabajamos», shared by Inicio and its own page. */
const processSteps = (texts: PageTexts) =>
  [1, 2, 3, 4]
    .map((step) => ({
      title: texts[`steps.${step}.title`] ?? '',
      text: texts[`steps.${step}.text`] ?? '',
    }))
    .filter((step) => step.title !== '')

export type HomeTexts = ReturnType<typeof toHomeTexts>

/** The texts of Inicio, grouped by section, from the Inicio and Cómo trabajamos texts. */
export const toHomeTexts = (home: PageTexts, process: PageTexts) => {
  const read = (key: string): string => home[key] ?? ''
  return {
    hero: {
      eyebrow: read('hero.eyebrow'),
      title: splitHighlight(read('hero.title'), read('hero.highlight')),
      text: read('hero.text'),
      cta: {
        label: read('hero.ctaLabel'),
        href: ctaHref(read('hero.ctaTarget')),
      },
    },
    manifesto: {
      title: read('manifesto.title'),
      text: read('manifesto.text'),
    },
    sections: {
      services: read('sections.services'),
      process: read('sections.process'),
      projects: read('sections.projects'),
    },
    steps: processSteps(process),
    stats: [1, 2, 3].map((stat) => ({
      value: read(`stats.${stat}.value`),
      label: read(`stats.${stat}.label`),
    })),
    story: {
      title: read('story.title'),
      text: read('story.text'),
    },
  }
}

export const loadHomeTexts = async (): Promise<HomeTexts> => {
  const [home, process] = await Promise.all([
    loadPublicPageTexts('home'),
    loadPublicPageTexts('process'),
  ])
  return toHomeTexts(home, process)
}

/** Numbered items, such as deliverables: blank titles are dropped. */
const itemsOf = (texts: PageTexts, prefix: string, count: number) =>
  Array.from({ length: count }, (_, index) => ({
    title: texts[`${prefix}.${index + 1}.title`] ?? '',
    text: texts[`${prefix}.${index + 1}.text`] ?? '',
  })).filter((item) => item.title !== '')

/** The deliverables, each with what the client does at that stage. */
const deliverablesOf = (texts: PageTexts) =>
  Array.from({ length: 4 }, (_, index) => ({
    title: texts[`deliverables.${index + 1}.title`] ?? '',
    text: texts[`deliverables.${index + 1}.text`] ?? '',
    mark: texts[`deliverables.${index + 1}.mark`] ?? '',
  })).filter((item) => item.title !== '')

export type ProcessTexts = ReturnType<typeof toProcessTexts>

/** The texts of Cómo trabajamos, grouped by section. */
export const toProcessTexts = (texts: PageTexts) => ({
  hero: {
    title: texts['hero.title'] ?? '',
    text: texts['hero.text'] ?? '',
  },
  statement: texts['hero.statement'] ?? '',
  steps: {
    title: texts['steps.title'] ?? '',
    items: processSteps(texts),
  },
  deliverables: {
    title: texts['deliverables.title'] ?? '',
    items: deliverablesOf(texts),
  },
  principles: {
    title: texts['principles.title'] ?? '',
    items: itemsOf(texts, 'principles', 3),
  },
})

export const loadProcessTexts = async (): Promise<ProcessTexts> =>
  toProcessTexts(await loadPublicPageTexts('process'))

export type AboutTexts = ReturnType<typeof toAboutTexts>

const statOf = (texts: PageTexts, index: number) => ({
  value: texts[`origin.stats.${index}.value`] ?? '',
  label: texts[`origin.stats.${index}.label`] ?? '',
})

/** The texts of Nosotros, grouped by section. */
export const toAboutTexts = (texts: PageTexts) => {
  const read = (key: string): string => texts[key] ?? ''
  return {
    hero: {
      title: read('hero.title'),
      text: read('hero.text'),
    },
    history: {
      title: read('history.title'),
      text: read('history.text'),
      mission: read('mission'),
      vision: read('vision'),
    },
    origin: {
      title: read('origin.title'),
      text: read('origin.text'),
      stats: [statOf(texts, 1), statOf(texts, 2)].filter(
        (stat) => stat.value !== '',
      ),
    },
    values: {
      title: read('values.title'),
      items: itemsOf(texts, 'values', 4),
    },
    pillars: {
      title: read('pillars.title'),
      items: itemsOf(texts, 'pillars', 5),
    },
  }
}

export const loadAboutTexts = async (): Promise<AboutTexts> =>
  toAboutTexts(await loadPublicPageTexts('about'))

export type ContactTexts = ReturnType<typeof toContactTexts>

/** The texts of Contacto and of the Gracias screen. */
export const toContactTexts = (texts: PageTexts) => {
  const read = (key: string): string => texts[key] ?? ''
  const closing = toClosingSection(texts)
  return {
    hero: { title: read('hero.title'), text: read('hero.text') },
    form: { title: closing.formTitle, note: closing.formNote },
    next: { title: read('next.title'), items: itemsOf(texts, 'next', 3) },
    thanks: { title: read('thanks.title'), text: read('thanks.text') },
  }
}

export const loadContactTexts = async (): Promise<ContactTexts> =>
  toContactTexts(await loadPublicPageTexts('contact'))
