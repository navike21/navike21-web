import { ClientsScreen } from '@modules/clients'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Clientes y testimonios' }

type ClientsPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  return <ClientsScreen searchParams={await searchParams} />
}
