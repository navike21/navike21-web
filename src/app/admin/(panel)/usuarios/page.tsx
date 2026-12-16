import { UsersScreen } from '@modules/users'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Usuarios' }

export default function UsersPage() {
  return <UsersScreen />
}
