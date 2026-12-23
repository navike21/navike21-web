import type { PageTexts, TextPage } from './pageTexts'

export type StoredPageTexts = {
  readonly texts: PageTexts
  readonly updatedAt: Date
}

export interface PageTextRepository {
  find(page: TextPage): Promise<StoredPageTexts | null>
  /** Creates the page's row the first time and replaces its texts after that. */
  save(page: TextPage, texts: PageTexts): Promise<void>
}
