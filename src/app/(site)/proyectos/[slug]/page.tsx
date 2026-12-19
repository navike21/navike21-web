import { publicCaseMetadata, PublicCaseScreen } from '@modules/projects'
import type { Metadata } from 'next'

type CasePageProps = {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: CasePageProps): Promise<Metadata> {
  const { slug } = await params
  return publicCaseMetadata(slug)
}

export default async function CasePage({ params }: CasePageProps) {
  const { slug } = await params
  return <PublicCaseScreen slug={slug} />
}
