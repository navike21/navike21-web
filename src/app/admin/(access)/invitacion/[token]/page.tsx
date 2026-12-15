import { AccountTokenScreen } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Aceptar invitación' }

type PageProps = {
  readonly params: Promise<{ token: string }>
}

export default async function InvitationPageToken({ params }: PageProps) {
  const { token } = await params
  return (
    <AccountTokenScreen
      purpose="invitation"
      token={decodeURIComponent(token)}
    />
  )
}
