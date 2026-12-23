import { AccountScreen } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi cuenta' }

export default function MyAccountPage() {
  return <AccountScreen />
}
