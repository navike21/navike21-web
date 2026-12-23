import { SiteSettingsScreen } from '@modules/settings'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Ajustes' }

export default function SettingsPage() {
  return <SiteSettingsScreen />
}
