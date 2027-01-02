import { YouTubeScreen } from '@modules/youtube'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'YouTube' }

type YouTubePageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function YouTubePage({ searchParams }: YouTubePageProps) {
  return <YouTubeScreen searchParams={await searchParams} />
}
