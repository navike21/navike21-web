import type {
  SiteStatus,
  SiteStatusChange,
  SiteStatusInput,
} from './siteStatus'

export interface SiteStatusRepository {
  /** Null until someone saves a status in this environment. */
  find(): Promise<SiteStatus | null>
  /** Saves the status and keeps a line in the history, in one batch. */
  save(input: SiteStatusInput, userId: string): Promise<void>
  recentChanges(limit: number): Promise<readonly SiteStatusChange[]>
}
