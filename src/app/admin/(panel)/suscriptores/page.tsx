import { SubscribersScreen } from '@modules/subscribers'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Suscriptores' }

type SubscribersPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function SubscribersPage({
  searchParams,
}: SubscribersPageProps) {
  return <SubscribersScreen searchParams={await searchParams} />
}
