import { purgeExpiredMessagesJob } from './retentionJob'

const mocks = vi.hoisted(() => ({
  purge: vi.fn<() => Promise<number>>(async () => 2),
}))

vi.mock('@vercel/schedules', () => ({
  handleSchedule: (handler: (...args: unknown[]) => Promise<void>) => {
    return async () => {
      await handler()
      return new Response(null, { status: 200 })
    }
  },
}))
vi.mock('../application/contactUseCases', () => ({
  purgeExpiredMessages: mocks.purge,
}))
vi.mock('../composition', () => ({ getContactDeps: () => ({ id: 'deps' }) }))

describe('daily message clean-up job', () => {
  it('purges expired messages on each scheduled run', async () => {
    // Act
    const response = await purgeExpiredMessagesJob(
      new Request('https://navike21.com/api/limpieza-de-mensajes', {
        method: 'POST',
      }),
    )

    // Assert
    expect(response.status).toBe(200)
    expect(mocks.purge).toHaveBeenCalledWith({ id: 'deps' })
  })
})
