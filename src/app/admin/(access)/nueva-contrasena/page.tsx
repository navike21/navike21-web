import { AccountTokenScreen } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Nueva contraseña' }

type PageProps = {
  readonly searchParams: Promise<{ token?: string }>
}

/** Older links carried the token in the query string. */
export default async function NewPasswordPage({ searchParams }: PageProps) {
  const { token } = await searchParams
  return <AccountTokenScreen purpose="password_reset" token={token} />
}
