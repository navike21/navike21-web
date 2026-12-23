import type { SiteSettings } from './siteSettings'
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

export type SavedSiteSettings = {
  readonly settings: SiteSettings
  readonly updatedAt: Date
  /** Null when the account that saved them was deleted. */
  readonly updatedBy: string | null
}

export interface SiteSettingsRepository {
  /** Null until someone saves Ajustes in this environment. */
  find(): Promise<SavedSiteSettings | null>
  save(settings: SiteSettings, userId: string): Promise<void>
}

/** The share image, kept as in use in the media library. */
export interface SettingsMedia {
  findExisting(ids: readonly string[]): Promise<ReadonlySet<string>>
  syncShareImage(mediaId: string | null): Promise<void>
}
