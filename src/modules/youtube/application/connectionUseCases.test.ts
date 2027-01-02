import { err, ok } from '@shared/domain'

import type {
  YouTubeApi,
  YouTubeConnectionRepository,
} from '../domain/youtubePorts'
import { CONNECTION, NOW } from '../testFixtures'
import {
  canManageConnection,
  completeConnection,
  disconnect,
  getConnection,
  type ConnectionDeps,
} from './connectionUseCases'

const ADMIN = { id: 'admin-1', role: 'admin' } as const
const EDITOR = { id: 'editor-1', role: 'editor' } as const
const INPUT = { code: 'code', redirectUri: 'https://x/cb', codeVerifier: 'v' }

const makeDeps = () => {
  const connections = {
    find: vi.fn<YouTubeConnectionRepository['find']>(async () => CONNECTION),
    refreshToken: vi.fn<YouTubeConnectionRepository['refreshToken']>(
      async () => 'refresh',
    ),
    save: vi.fn<YouTubeConnectionRepository['save']>(async () => undefined),
    markRevoked: vi.fn<YouTubeConnectionRepository['markRevoked']>(),
    remove: vi.fn<YouTubeConnectionRepository['remove']>(async () => undefined),
  }
  const api = {
    authorizationUrl: vi.fn<YouTubeApi['authorizationUrl']>(),
    exchangeCode: vi.fn<YouTubeApi['exchangeCode']>(async () =>
      ok({ refreshToken: 'refresh', accessToken: 'access' }),
    ),
    accessToken: vi.fn<YouTubeApi['accessToken']>(),
    channel: vi.fn<YouTubeApi['channel']>(async () =>
      ok({ id: 'UC1', title: 'navike21' }),
    ),
    upload: vi.fn<YouTubeApi['upload']>(),
    statuses: vi.fn<YouTubeApi['statuses']>(),
    revoke: vi.fn<YouTubeApi['revoke']>(async () => undefined),
  }
  const deps: ConnectionDeps = { connections, api, clock: () => NOW }
  return { deps, connections, api }
}

describe('YouTube connection', () => {
  it('saves the channel with its refresh token', async () => {
    // Arrange
    const { deps, connections } = makeDeps()

    // Act
    const result = await completeConnection(deps, ADMIN, INPUT)

    // Assert
    expect(result).toEqual(ok({ id: 'UC1', title: 'navike21' }))
    expect(connections.save).toHaveBeenCalledWith({
      channelId: 'UC1',
      channelTitle: 'navike21',
      refreshToken: 'refresh',
      connectedAt: NOW,
      connectedById: 'admin-1',
    })
  })

  it('lets only administrators connect or disconnect', async () => {
    // Arrange
    const { deps, api } = makeDeps()

    // Act
    const connected = await completeConnection(deps, EDITOR, INPUT)
    const disconnected = await disconnect(deps, EDITOR)

    // Assert
    expect(connected).toEqual(err({ code: 'FORBIDDEN' }))
    expect(disconnected).toEqual(err({ code: 'FORBIDDEN' }))
    expect(api.exchangeCode).not.toHaveBeenCalled()
    expect(canManageConnection(ADMIN)).toBe(true)
  })

  it('reports Google refusals, a missing refresh token and a missing channel', async () => {
    // Arrange
    const { deps, api } = makeDeps()
    api.exchangeCode.mockResolvedValueOnce(
      err({ code: 'REJECTED', detail: 'invalid_grant' }),
    )
    api.exchangeCode.mockResolvedValueOnce(
      ok({ refreshToken: '', accessToken: 'a' }),
    )
    api.channel.mockResolvedValueOnce(
      err({ code: 'REJECTED', detail: 'sin canal' }),
    )
    api.channel.mockResolvedValueOnce(
      err({ code: 'TEMPORARY', detail: 'HTTP 503' }),
    )

    // Act
    const refused = await completeConnection(deps, ADMIN, INPUT)
    const noToken = await completeConnection(deps, ADMIN, INPUT)
    const noChannel = await completeConnection(deps, ADMIN, INPUT)
    const down = await completeConnection(deps, ADMIN, INPUT)

    // Assert
    expect(refused).toEqual(
      err({ code: 'GOOGLE_REFUSED', detail: 'invalid_grant' }),
    )
    expect(noToken).toEqual(err({ code: 'NO_REFRESH_TOKEN' }))
    expect(noChannel).toEqual(err({ code: 'NO_CHANNEL' }))
    expect(down).toEqual(err({ code: 'GOOGLE_REFUSED', detail: 'HTTP 503' }))
  })

  it('revokes the token and forgets the channel', async () => {
    // Arrange
    const { deps, api, connections } = makeDeps()
    api.revoke.mockRejectedValueOnce(new Error('offline'))

    // Act
    const result = await disconnect(deps, ADMIN)

    // Assert
    expect(result.ok).toBe(true)
    expect(api.revoke).toHaveBeenCalledWith('refresh')
    expect(connections.remove).toHaveBeenCalled()
    expect(await getConnection(deps)).toEqual(CONNECTION)
  })

  it('skips the revoke when there is no token', async () => {
    // Arrange
    const { deps, api, connections } = makeDeps()
    connections.refreshToken.mockResolvedValueOnce(null)

    // Act
    await disconnect(deps, ADMIN)

    // Assert
    expect(api.revoke).not.toHaveBeenCalled()
  })
})
