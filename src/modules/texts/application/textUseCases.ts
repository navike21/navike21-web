import { err, ok, type Result } from '@shared/domain'

import {
  checkTexts,
  TEXT_PAGE_DEFINITIONS,
  mergeTexts,
  tidyTexts,
  type PageTexts,
  type TextFieldErrors,
  type TextPage,
} from '../domain/pageTexts'
import type { PageTextRepository } from '../domain/textPorts'

export const textsAdminHref = (
  page: TextPage,
): `/admin/textos?pagina=${string}` =>
  `/admin/textos?pagina=${TEXT_PAGE_DEFINITIONS[page].slug}`

export type TextDeps = {
  readonly texts: PageTextRepository
}

export type LoadedPageTexts = {
  readonly texts: PageTexts
  /** Null until the page is saved for the first time: it still shows the design's texts. */
  readonly updatedAt: Date | null
}

/** The page's texts, with the design's text wherever nothing was saved. */
export const loadPageTexts = async (
  deps: TextDeps,
  page: TextPage,
): Promise<LoadedPageTexts> => {
  const stored = await deps.texts.find(page)
  return {
    texts: mergeTexts(page, stored?.texts ?? null),
    updatedAt: stored?.updatedAt ?? null,
  }
}

/** Saves and publishes at once, like the other screens of the gestor. */
export const savePageTexts = async (
  deps: TextDeps,
  page: TextPage,
  input: PageTexts,
): Promise<Result<void, TextFieldErrors>> => {
  const texts = tidyTexts(page, input)
  const errors = checkTexts(page, texts)
  if (Object.keys(errors).length > 0) return err(errors)
  await deps.texts.save(page, texts)
  return ok(undefined)
}
