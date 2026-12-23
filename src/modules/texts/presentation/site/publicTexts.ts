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
