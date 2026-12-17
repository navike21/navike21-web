import { ProjectsScreen } from '@modules/projects'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Proyectos' }

type ProjectsPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  return <ProjectsScreen searchParams={await searchParams} />
}
