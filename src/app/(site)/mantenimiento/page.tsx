import { readPublicSiteStatus } from '@modules/settings'
import { MaintenanceScreen } from '@modules/site'
import type { Metadata } from 'next'
import { connection } from 'next/server'

export const metadata: Metadata = {
  title: 'Mantenimiento en curso',
  robots: { index: false },
}

export default async function MaintenancePage() {
  await connection()
  const { maintenanceUntil } = await readPublicSiteStatus()
  return <MaintenanceScreen until={maintenanceUntil} now={new Date()} />
}
