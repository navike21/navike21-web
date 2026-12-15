import { MediaLibraryScreen } from '@modules/media'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Biblioteca' }

type MediaPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function MediaPage({ searchParams }: MediaPageProps) {
  return <MediaLibraryScreen searchParams={await searchParams} />
}
