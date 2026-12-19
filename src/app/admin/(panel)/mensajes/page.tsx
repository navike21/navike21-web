import { MessagesScreen } from '@modules/contact'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mensajes' }

type MessagesPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function MessagesPage({
  searchParams,
}: MessagesPageProps) {
  return <MessagesScreen searchParams={await searchParams} />
}
