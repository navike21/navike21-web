import type { User } from '@modules/auth'

import type * as ServiceUseCases from '../application/serviceUseCases'
import { WEB_CONTENT } from '../testFixtures'
import { saveServiceAction } from './serviceActions'

type UseCases = typeof ServiceUseCases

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
  saveService: vi.fn<UseCases['saveService']>(),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../application/serviceUseCases', () => ({
  saveService: mocks.saveService,
}))
vi.mock('../composition', () => ({ getServiceDeps: () => ({}) }))

const form = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const IDLE = { status: 'idle' } as const
const content = JSON.stringify({ ...WEB_CONTENT, imageMediaId: null })

beforeEach(() => {
  mocks.requireUser.mockResolvedValue(EDITOR)
  mocks.saveService.mockResolvedValue({ ok: true, value: undefined })
})

describe('saveServiceAction', () => {
  it('saves, refreshes the admin and the public pages', async () => {
    const state = await saveServiceAction(IDLE, form({ key: 'web', content }))
    expect(state).toEqual({
      status: 'success',
      message: 'Cambios guardados y publicados.',
    })
    expect(mocks.saveService).toHaveBeenCalledWith(
      {},
      {
        key: 'web',
        content: expect.objectContaining({ name: 'Web y e-commerce' }),
      },
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/servicios')
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/servicios', 'layout')
  })

  it('refuses an unknown service or broken content', async () => {
    expect(
      await saveServiceAction(IDLE, form({ key: 'seo', content })),
    ).toEqual({ status: 'error', message: 'No pudimos leer el formulario.' })
    const broken = await saveServiceAction(
      IDLE,
      form({ key: 'web', content: '{nope' }),
    )
    expect(broken.status).toBe('error')
    expect(mocks.saveService).not.toHaveBeenCalled()
  })

  it('marks the fields with problems', async () => {
    const state = await saveServiceAction(
      IDLE,
      form({
        key: 'web',
        content: JSON.stringify({
          ...WEB_CONTENT,
          imageMediaId: null,
          name: '',
          keyPoints: ['Uno'],
        }),
      }),
    )
    expect(state.status).toBe('error')
    expect(state.fieldErrors?.['name']).toBe('Nombre: no puede quedar vacío.')
    expect(state.fieldErrors?.['keyPoints']).toBe(
      'Puntos clave: escribe entre 3 y 6.',
    )
  })

  it('explains a refusal from the use case', async () => {
    mocks.saveService.mockResolvedValue({
      ok: false,
      error: { code: 'SLUG_TAKEN' },
    })
    expect(
      await saveServiceAction(IDLE, form({ key: 'web', content })),
    ).toEqual({
      status: 'error',
      message: 'Otro servicio ya usa esa dirección web. Cámbiala.',
    })
  })
})
