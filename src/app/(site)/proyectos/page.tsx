import { PublicProjectsScreen } from '@modules/projects'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Proyectos',
  description:
    'Webs, tiendas, apps y marcas que hicimos con nuestros clientes, contadas sin adornos.',
  alternates: { canonical: '/proyectos' },
}

type ProjectsPageProps = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  return <PublicProjectsScreen searchParams={await searchParams} />
}
