import { ProjectEditorScreen } from '@modules/projects'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Editar proyecto' }

type ProjectPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params
  return <ProjectEditorScreen id={id} />
}
