import type * as SubscriberUseCases from '../application/subscriberUseCases'
import { deleteSubscriberAction } from './subscriberActions'

type UseCases = typeof SubscriberUseCases

const ID = '6a1f2b3c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string) => void>(),
  requireUser: vi.fn<() => Promise<unknown>>(),
  remove: vi.fn<UseCases['deleteSubscriber']>(),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({
  requireUser: mocks.requireUser,
  canManageUsers: (role: unknown) => role === 'admin',
}))
vi.mock('../application/subscriberUseCases', () => ({
  deleteSubscriber: mocks.remove,
}))
vi.mock('../composition', () => ({ getSubscriberDeps: () => ({}) }))

const submit = (id: string) => {
  const formData = new FormData()
  formData.set('id', id)
  return deleteSubscriberAction({ status: 'idle' }, formData)
}

describe('delete subscriber action', () => {
  beforeEach(() => {
    mocks.remove.mockReset()
    mocks.requireUser.mockResolvedValue({ role: 'admin' })
  })

  it('lets an admin delete the email', async () => {
    // Arrange
    mocks.remove.mockResolvedValue({ ok: true, value: undefined })

    // Act
    const state = await submit(ID)

    // Assert
    expect(state).toEqual({ status: 'success', message: 'Suscriptor borrado.' })
    expect(mocks.remove).toHaveBeenCalledWith({}, ID)
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/suscriptores')
  })

  it('refuses an editor', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValue({ role: 'editor' })

    // Act
    const state = await submit(ID)

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'Solo un admin puede borrar suscriptores.',
    })
    expect(mocks.remove).not.toHaveBeenCalled()
  })

  it('rejects an invalid id', async () => {
    // Act
    const state = await submit('nope')

    // Assert
    expect(state).toEqual({ status: 'error', message: 'Suscriptor inválido.' })
  })

  it('says when the email is already gone', async () => {
    // Arrange
    mocks.remove.mockResolvedValue({
      ok: false,
      error: { code: 'SUBSCRIBER_NOT_FOUND' },
    })

    // Act
    const state = await submit(ID)

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'Ese suscriptor ya no existe.',
    })
  })
})
