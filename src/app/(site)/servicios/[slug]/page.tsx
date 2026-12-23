import { publicServiceMetadata, PublicServiceScreen } from '@modules/services'
import type { Metadata } from 'next'

type ServicePageProps = {
  readonly params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params
  return publicServiceMetadata(slug)
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params
  return <PublicServiceScreen slug={slug} />
}
