import { PageTextsScreen } from '@modules/texts'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Textos de páginas' }

type PageTextsPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PageTextsPage({
  searchParams,
}: PageTextsPageProps) {
  return <PageTextsScreen searchParams={await searchParams} />
}
