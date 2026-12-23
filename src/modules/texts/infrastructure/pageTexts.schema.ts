import { sql } from 'drizzle-orm'
import { jsonb, pgEnum, pgTable, timestamp } from 'drizzle-orm/pg-core'

import { TEXT_PAGES, type PageTexts } from '../domain/pageTexts'

export const textPageEnum = pgEnum('text_page', TEXT_PAGES)

/** One row per page, created when it is first saved. Until then the code's defaults are shown. */
export const pageTextsTable = pgTable('page_texts', {
  page: textPageEnum('page').primaryKey(),
  texts: jsonb('texts').$type<PageTexts>().notNull().default({}),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => sql`now()`),
})
