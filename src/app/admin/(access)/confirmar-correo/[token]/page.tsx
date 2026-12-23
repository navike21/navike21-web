import { EmailChangeScreen } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Confirmar correo' }

type PageProps = {
  readonly params: Promise<{ token: string }>
}

export default async function ConfirmEmailPage({ params }: PageProps) {
  const { token } = await params
  return <EmailChangeScreen token={decodeURIComponent(token)} />
}
