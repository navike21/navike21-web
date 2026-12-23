import 'server-only'
import { getDatabase } from '@shared/infrastructure/database'

import type { TextDeps } from './application/textUseCases'
import { createDrizzlePageTextRepository } from './infrastructure/drizzlePageTextRepository'

export const getTextDeps = (): TextDeps => ({
  texts: createDrizzlePageTextRepository(getDatabase()),
})
