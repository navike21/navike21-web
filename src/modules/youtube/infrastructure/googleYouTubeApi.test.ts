import { VIDEO_DETAILS } from '../testFixtures'
import {
  createGoogleYouTubeApi,
  GOOGLE_URLS,
  googleError,
} from './googleYouTubeApi'

type Call = { readonly url: string; readonly init: RequestInit }

const json = (body: unknown, init: { readonly status?: number } = {}) =>
  new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'Content-Type': 'application/json' },
  })

const urlOf = (input: string | URL | Request): string =>
  input instanceof Request ? input.url : input.toString()

const bodyText = (init: RequestInit | undefined): string => {
  const body = init?.body
  if (body instanceof URLSearchParams) return body.toString()
  return typeof body === 'string' ? body : ''
}

const setup = (...responses: (Response | Error)[]) => {
  const calls: Call[] = []
  const fetcher = vi.fn<typeof fetch>(async (input, init = {}) => {
    calls.push({ url: urlOf(input), init })
    const next = responses.shift()
    if (!next) throw new Error('unexpected call')
    if (next instanceof Error) throw next
    return next
  })
  const api = createGoogleYouTubeApi({
    clientId: 'client-id',
    clientSecret: 'client-secret',
    fetcher,
  })
  return { api, calls }
}

const formOf = (init: RequestInit | undefined) =>
  Object.fromEntries(new URLSearchParams(bodyText(init)))

describe('Google OAuth', () => {
  it('builds the consent URL with offline access and PKCE', () => {
    // Arrange
    const { api } = setup()

    // Act
    const url = api.authorizationUrl({
      redirectUri: 'https://develop.navike21.com/api/youtube/oauth/callback',
      state: 'state-1',
      codeChallenge: 'challenge',
    })

    // Assert
    expect(url.origin + url.pathname).toBe(GOOGLE_URLS.authorize)
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: 'client-id',
      access_type: 'offline',
      prompt: 'consent',
      state: 'state-1',
      code_challenge: 'challenge',
      code_challenge_method: 'S256',
      scope:
        'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
    })
  })

  it('exchanges the code for tokens', async () => {
    // Arrange
    const { api, calls } = setup(
      json({ access_token: 'a', refresh_token: 'r' }),
    )

    // Act
    const result = await api.exchangeCode({
      code: 'c',
      redirectUri: 'https://x/cb',
      codeVerifier: 'v',
    })

    // Assert
    expect(result).toEqual({
      ok: true,
      value: { accessToken: 'a', refreshToken: 'r' },
    })
    expect(calls[0]?.url).toBe(GOOGLE_URLS.token)
    expect(formOf(calls[0]?.init)).toEqual({
      client_id: 'client-id',
      client_secret: 'client-secret',
      code: 'c',
      redirect_uri: 'https://x/cb',
      grant_type: 'authorization_code',
      code_verifier: 'v',
    })
  })

  it('refreshes the access token and spots a revoked grant', async () => {
    // Arrange
    const { api } = setup(
      json({ access_token: 'fresh' }),
      json(
        {
          error: 'invalid_grant',
          error_description: 'Token has been expired or revoked.',
        },
        { status: 400 },
      ),
      json({}),
    )

    // Act
    const fresh = await api.accessToken('r')
    const revoked = await api.accessToken('r')
    const empty = await api.accessToken('r')

    // Assert
    expect(fresh).toEqual({ ok: true, value: 'fresh' })
    expect(revoked).toEqual({
      ok: false,
      error: {
        code: 'AUTH_REVOKED',
        detail: 'invalid_grant: Token has been expired or revoked.',
      },
    })
    expect(empty.ok).toBe(false)
  })

  it('reads the signed-in channel', async () => {
    // Arrange
    const { api, calls } = setup(
      json({ items: [{ id: 'UC1', snippet: { title: 'navike21' } }] }),
      json({ items: [] }),
    )

    // Act
    const channel = await api.channel('access')
    const none = await api.channel('access')

    // Assert
    expect(channel).toEqual({
      ok: true,
      value: { id: 'UC1', title: 'navike21' },
    })
    expect(calls[0]?.url).toBe(`${GOOGLE_URLS.channels}?part=snippet&mine=true`)
    expect(calls[0]?.init.headers).toEqual({ Authorization: 'Bearer access' })
    expect(none).toEqual({
      ok: false,
      error: { code: 'REJECTED', detail: 'La cuenta no tiene canal' },
    })
  })
})

describe('YouTube upload', () => {
  const video = {
    details: VIDEO_DETAILS,
    contentType: 'video/mp4',
    bytes: new Uint8Array([1, 2, 3]),
  }

  it('opens a resumable session as private with publishAt and sends the bytes', async () => {
    // Arrange
    const { api, calls } = setup(
      new Response(null, {
        headers: { Location: 'https://upload.example/session' },
      }),
      json({ id: 'yt-1' }),
    )

    // Act
    const result = await api.upload('access', video)

    // Assert
    expect(result).toEqual({ ok: true, value: 'yt-1' })
    expect(calls[0]?.url).toBe(
      `${GOOGLE_URLS.upload}?uploadType=resumable&part=snippet,status`,
    )
    expect(calls[0]?.init.headers).toMatchObject({
      'X-Upload-Content-Length': '3',
      'X-Upload-Content-Type': 'video/mp4',
    })
    expect(JSON.parse(bodyText(calls[0]?.init))).toEqual({
      snippet: {
        title: VIDEO_DETAILS.title,
        description: VIDEO_DETAILS.description,
        tags: ['sistemas', 'pymes'],
        categoryId: '28',
        defaultLanguage: 'es',
        defaultAudioLanguage: 'es',
      },
      status: {
        privacyStatus: 'private',
        publishAt: '2027-01-05T00:00:00.000Z',
        selfDeclaredMadeForKids: false,
        containsSyntheticMedia: false,
        embeddable: true,
      },
    })
    expect(calls[1]).toMatchObject({
      url: 'https://upload.example/session',
      init: { method: 'PUT', body: video.bytes },
    })
  })

  it('classifies quota, server and network errors', async () => {
    // Arrange
    const quota = json(
      { error: { message: 'Quota', errors: [{ reason: 'quotaExceeded' }] } },
      { status: 403 },
    )
    const { api } = setup(
      quota,
      new Response('oops', { status: 503 }),
      new Error('ECONNRESET'),
      new Response(null),
      new Response(null, { headers: { Location: 'https://upload.example/s' } }),
      json({}),
    )

    // Act
    const results = [
      await api.upload('access', video),
      await api.upload('access', video),
      await api.upload('access', video),
      await api.upload('access', video),
      await api.upload('access', video),
    ]

    // Assert
    expect(
      results.map((result) => (result.ok ? 'ok' : result.error.code)),
    ).toEqual(['QUOTA', 'TEMPORARY', 'TEMPORARY', 'TEMPORARY', 'TEMPORARY'])
    expect(results[0]).toMatchObject({
      error: { detail: 'quotaExceeded: Quota' },
    })
    expect(results[2]).toMatchObject({ error: { detail: 'ECONNRESET' } })
  })

  it('maps other answers to rejected or revoked', async () => {
    // Act
    const rejected = await googleError(
      json(
        {
          error: { message: 'Bad title', errors: [{ reason: 'invalidTitle' }] },
        },
        { status: 400 },
      ),
    )
    const unauthorized = await googleError(new Response('', { status: 401 }))
    const limited = await googleError(new Response('', { status: 429 }))

    // Assert
    expect(rejected).toEqual({
      code: 'REJECTED',
      detail: 'invalidTitle: Bad title',
    })
    expect(unauthorized).toEqual({ code: 'AUTH_REVOKED', detail: 'HTTP 401' })
    expect(limited.code).toBe('QUOTA')
  })
})

describe('video status and revoke', () => {
  it('asks for the status of several videos at once', async () => {
    // Arrange
    const { api, calls } = setup(
      json({
        items: [
          {
            id: 'y1',
            status: { uploadStatus: 'processed', privacyStatus: 'public' },
          },
          {
            id: 'y2',
            status: {
              uploadStatus: 'rejected',
              privacyStatus: 'private',
              rejectionReason: 'duplicate',
            },
          },
          {
            id: 'y3',
            status: { uploadStatus: 'failed', failureReason: 'codec' },
          },
        ],
      }),
    )

    // Act
    const result = await api.statuses('access', ['y1', 'y2', 'y3'])

    // Assert
    expect(new URL(calls[0]?.url ?? '').searchParams.get('id')).toBe('y1,y2,y3')
    expect(result).toEqual({
      ok: true,
      value: [
        {
          id: 'y1',
          uploadStatus: 'processed',
          privacyStatus: 'public',
          reason: null,
        },
        {
          id: 'y2',
          uploadStatus: 'rejected',
          privacyStatus: 'private',
          reason: 'duplicate',
        },
        {
          id: 'y3',
          uploadStatus: 'failed',
          privacyStatus: '',
          reason: 'codec',
        },
      ],
    })
  })

  it('skips the call without ids and passes errors on', async () => {
    // Arrange
    const { api, calls } = setup(new Response('', { status: 500 }))

    // Act
    const empty = await api.statuses('access', [])
    const failed = await api.statuses('access', ['y1'])

    // Assert
    expect(empty).toEqual({ ok: true, value: [] })
    expect(failed.ok).toBe(false)
    expect(calls).toHaveLength(1)
  })

  it('revokes the token and ignores a refusal', async () => {
    // Arrange
    const { api, calls } = setup(new Response('', { status: 400 }))

    // Act
    await api.revoke('r')

    // Assert
    expect(calls[0]?.url).toBe(GOOGLE_URLS.revoke)
    expect(formOf(calls[0]?.init)).toEqual({ token: 'r' })
  })
})
