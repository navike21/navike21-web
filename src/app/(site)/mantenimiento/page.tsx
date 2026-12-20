import { MaintenanceScreen } from '@modules/site'
import { readSiteEnv } from '@shared/infrastructure/config'
import type { Metadata } from 'next'
import { connection } from 'next/server'

export const metadata: Metadata = {
  title: 'Mantenimiento en curso',
  robots: { index: false },
}

export default async function MaintenancePage() {
  await connection()
  return (
    <MaintenanceScreen
      until={readSiteEnv().maintenanceUntil}
      now={new Date()}
    />
  )
}
