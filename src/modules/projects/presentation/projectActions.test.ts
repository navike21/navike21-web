import type { User } from '@modules/auth'

import type * as ProjectUseCases from '../application/projectUseCases'
import {
  deleteProjectAction,
  reorderProjectsAction,
  saveProjectAction,
  setFeaturedAction,
  unpublishProjectAction,
} from './projectActions'

type UseCases = typeof ProjectUseCases

const EDITOR: User = {
  id: 'editor-1',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}
const PROJECT_ID = '2a6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const CONTENT = {
  title: 'Tentaciones Gourmet',
  slug: 'tentaciones-gourmet',
  client: '',
  category: 'web',
  workType: '',
  yearFrom: 2024,
  yearTo: null,
  summary: 'Resumen.',
  siteUrl: '',
  coverMediaId: null,
  logoMediaId: null,
  sections: [],
  galleryMediaIds: [],
  seoTitle: '',
  seoDescription: '',
}

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  redirect: vi.fn<(path: string) => never>(),
  requireUser: vi.fn<() => Promise<User>>(),
  useCases: {
    createDraftProject: vi.fn<UseCases['createDraftProject']>(),
    saveProject: vi.fn<UseCases['saveProject']>(),
    unpublishProject: vi.fn<UseCases['unpublishProject']>(),
    setProjectFeatured: vi.fn<UseCases['setProjectFeatured']>(),
    reorderProjects: vi.fn<UseCases['reorderProjects']>(),
    deleteProject: vi.fn<UseCases['deleteProject']>(),
  },
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../application/projectUseCases', () => mocks.useCases)
vi.mock('../composition', () => ({ getProjectDeps: () => ({}) }))

const IDLE = { status: 'idle' } as const

const formData = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const saveForm = (content: unknown, intent = 'draft') =>
  formData({ id: PROJECT_ID, intent, content: JSON.stringify(content) })

describe('project actions', () => {
  beforeEach(() => {
    mocks.requireUser.mockResolvedValue(EDITOR)
  })

  it('saves a draft from the editor form', async () => {
    // Arrange
    mocks.useCases.saveProject.mockResolvedValue({
      ok: true,
      value: {
        ...CONTENT,
        category: 'web',
        siteUrl: null,
        id: PROJECT_ID,
        featured: false,
        position: 1,
        published: null,
        publishedAt: null,
        createdAt: new Date('2026-12-01T00:00:00Z'),
        updatedAt: new Date('2026-12-01T00:00:00Z'),
        status: 'draft',
        hasUnpublishedChanges: false,
      },
    })

    // Act
    const state = await saveProjectAction(IDLE, saveForm(CONTENT))

    // Assert
    expect(state).toEqual({ status: 'success', message: 'Borrador guardado.' })
    expect(mocks.useCases.saveProject).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ id: PROJECT_ID, publish: false }),
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/proyectos', 'layout')
  })

  it('marks the fields that need fixing', async () => {
    // Arrange
    const content = { ...CONTENT, title: '' }

    // Act
    const state = await saveProjectAction(IDLE, saveForm(content))

    // Assert
    expect(state.status).toBe('error')
    expect(state.fieldErrors?.['title']).toBe('Escribe el título del proyecto.')
    expect(mocks.useCases.saveProject).not.toHaveBeenCalled()
  })

  it('says what is missing to publish', async () => {
    // Arrange
    mocks.useCases.saveProject.mockResolvedValue({
      ok: false,
      error: { code: 'INCOMPLETE', missing: ['summary', 'cover'] },
    })

    // Act
    const state = await saveProjectAction(IDLE, saveForm(CONTENT, 'publish'))

    // Assert
    expect(state).toEqual({
      status: 'error',
      message:
        'Para publicar falta el resumen, una portada o una foto en la galería.',
    })
  })

  it('rejects a form it cannot read', async () => {
    // Arrange
    const form = formData({ id: 'x', intent: 'draft', content: '{' })

    // Act
    const state = await saveProjectAction(IDLE, form)

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'No pudimos leer el formulario.',
    })
  })

  it('moves a project back to draft', async () => {
    // Arrange
    mocks.useCases.unpublishProject.mockResolvedValue({
      ok: true,
      value: undefined,
    })

    // Act
    const state = await unpublishProjectAction(
      IDLE,
      formData({ id: PROJECT_ID }),
    )

    // Assert
    expect(state).toEqual({
      status: 'success',
      message: 'El proyecto volvió a borrador.',
    })
  })

  it('marks a project as featured', async () => {
    // Arrange
    mocks.useCases.setProjectFeatured.mockResolvedValue({
      ok: true,
      value: undefined,
    })

    // Act
    await setFeaturedAction(formData({ id: PROJECT_ID, featured: 'true' }))

    // Assert
    expect(mocks.useCases.setProjectFeatured).toHaveBeenCalledWith(
      {},
      { id: PROJECT_ID, featured: true },
    )
  })

  it('explains when the list changed while sorting', async () => {
    // Arrange
    mocks.useCases.reorderProjects.mockResolvedValue({
      ok: false,
      error: { code: 'INVALID_ORDER' },
    })

    // Act
    const state = await reorderProjectsAction([PROJECT_ID])

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'La lista cambió mientras la ordenabas. Recarga la página.',
    })
  })

  it('goes back to the list after deleting', async () => {
    // Arrange
    mocks.useCases.deleteProject.mockResolvedValue({
      ok: true,
      value: undefined,
    })

    // Act
    await deleteProjectAction(IDLE, formData({ id: PROJECT_ID }))

    // Assert
    expect(mocks.redirect).toHaveBeenCalledWith('/admin/proyectos')
  })
})
