import type { User } from '@modules/auth'

import type * as TextUseCases from '../application/textUseCases'
import { defaultTexts } from '../domain/pageTexts'
import { savePageTextsAction } from './textActions'

type UseCases = typeof TextUseCases

const EDITOR: User = {
  id: 'editor-1',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  requireUser: vi.fn<() => Promise<User>>(),
  savePageTexts: vi.fn<UseCases['savePageTexts']>(),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../application/textUseCases', () => ({
  savePageTexts: mocks.savePageTexts,
}))
vi.mock('../composition', () => ({ getTextDeps: () => ({}) }))

const form = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const IDLE = { status: 'idle' } as const
const texts = JSON.stringify(defaultTexts('home'))

beforeEach(() => {
  mocks.requireUser.mockResolvedValue(EDITOR)
  mocks.savePageTexts.mockResolvedValue({ ok: true, value: undefined })
})

describe('savePageTextsAction', () => {
  it('saves and refreshes the gestor and the whole site', async () => {
    // Act
    const state = await savePageTextsAction(IDLE, form({ page: 'home', texts }))

    // Assert
    expect(state).toEqual({
      status: 'success',
      message: 'Cambios guardados y publicados.',
    })
    expect(mocks.savePageTexts).toHaveBeenCalledWith(
      {},
      'home',
      expect.objectContaining({
        'hero.title': 'Vemos el potencial de tu negocio.',
      }),
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/textos')
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('refuses an unknown page or texts it cannot read', async () => {
    // Act
    const unknown = await savePageTextsAction(
      IDLE,
      form({ page: 'blog', texts }),
    )
    const broken = await savePageTextsAction(
      IDLE,
      form({ page: 'home', texts: '{nope' }),
    )

    // Assert
    expect(unknown).toEqual({
      status: 'error',
      message: 'No pudimos leer el formulario.',
    })
    expect(broken.status).toBe('error')
    expect(mocks.savePageTexts).not.toHaveBeenCalled()
  })

  it('marks the fields with problems and does not refresh the site', async () => {
    // Arrange
    mocks.savePageTexts.mockResolvedValue({
      ok: false,
      error: { 'hero.title': 'Escribe este texto.' },
    })

    // Act
    const state = await savePageTextsAction(IDLE, form({ page: 'home', texts }))

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: { 'hero.title': 'Escribe este texto.' },
    })
    expect(mocks.revalidatePath).not.toHaveBeenCalled()
  })
})
