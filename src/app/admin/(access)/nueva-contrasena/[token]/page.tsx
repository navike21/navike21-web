import { AccountTokenScreen } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Nueva contraseña' }

type PageProps = {
  readonly params: Promise<{ token: string }>
}

export default async function NewPasswordPageToken({ params }: PageProps) {
  const { token } = await params
  return (
    <AccountTokenScreen
      purpose="password_reset"
      token={decodeURIComponent(token)}
    />
  )
}
