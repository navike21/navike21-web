import { render, screen } from '@testing-library/react'

import type { PublicProjectCard } from './publicProjectView'
import { RelatedProjectSection } from './RelatedProjectSection'

const mocks = vi.hoisted(() => ({
  loadProjectCards: vi.fn<() => Promise<readonly PublicProjectCard[]>>(),
}))

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('./publicProjectData', () => ({
  loadProjectCards: mocks.loadProjectCards,
}))

const card = (
  id: string,
  category: PublicProjectCard['category'],
  featured: boolean,
): PublicProjectCard => ({
  id,
  href: `/proyectos/${id}`,
  title: `Proyecto ${id}`,
  label: '',
  summary: 'Resumen.',
  category,
  featured,
  image: null,
  logo: null,
})

describe('related project section', () => {
  it('shows the featured project of the category first', async () => {
    mocks.loadProjectCards.mockResolvedValue([
      card('uno', 'web', false),
      card('dos', 'web', true),
      card('tres', 'apps', true),
    ])
    render(await RelatedProjectSection({ category: 'web' }))
    expect(
      screen.getByRole('link', { name: 'Ver el caso completo' }),
    ).toHaveAttribute('href', '/proyectos/dos')
  })

  it('shows nothing when the category has no project', async () => {
    mocks.loadProjectCards.mockResolvedValue([card('uno', 'web', false)])
    expect(await RelatedProjectSection({ category: 'brand' })).toBeNull()
  })
})
