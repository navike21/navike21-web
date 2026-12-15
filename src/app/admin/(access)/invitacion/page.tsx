import { AccountTokenScreen } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Aceptar invitación' }

type PageProps = {
  readonly searchParams: Promise<{ token?: string }>
}

/** Older links carried the token in the query string. */
export default async function InvitationPage({ searchParams }: PageProps) {
  const { token } = await searchParams
  return <AccountTokenScreen purpose="invitation" token={token} />
}
