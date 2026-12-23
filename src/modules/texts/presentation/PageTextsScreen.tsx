import 'server-only'
import { requireUser } from '@modules/auth'
import { readAppEnv } from '@shared/infrastructure/config'

import { loadPageTexts } from '../application/textUseCases'
import { getTextDeps } from '../composition'
import { pageBySlug, type TextPage } from '../domain/pageTexts'
import { PageTextsEditor } from './PageTextsEditor'

/** Pages that already read these texts on the site, and where to see them. */
const LIVE_PATHS: Partial<Record<TextPage, string>> = {
  contact: '/servicios#conversemos',
}

type PageTextsScreenProps = {
  readonly searchParams: Record<string, string | string[] | undefined>
}

/** /admin/textos: one tab per page, its texts as cards. */
export const PageTextsScreen = async ({
  searchParams,
}: PageTextsScreenProps) => {
  await requireUser()
  const page = pageBySlug(searchParams['pagina']) ?? 'home'
  const { texts, updatedAt } = await loadPageTexts(getTextDeps(), page)
  const path = LIVE_PATHS[page]

  return (
    <PageTextsEditor
      key={`${page}-${updatedAt?.getTime() ?? 0}`}
      page={page}
      texts={texts}
      publicUrl={path ? new URL(path, readAppEnv().appUrl).href : null}
    />
  )
}
