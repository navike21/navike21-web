import { ServicesScreen } from '@modules/services'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Servicios' }

type ServicesPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ServicesPage({
  searchParams,
}: ServicesPageProps) {
  return <ServicesScreen searchParams={await searchParams} />
}
