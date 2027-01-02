import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CONNECTION, makeVideo } from '../testFixtures'
import { ConfirmActionButton } from './ConfirmActionButton'
import { ScheduleVideoForm } from './ScheduleVideoForm'
import { YouTubeScreen } from './YouTubeScreen'

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({
    id: 'a',
    role: 'admin',
  })),
  configured: vi.fn<() => boolean>(() => true),
  connection: vi.fn<() => Promise<unknown>>(),
  videos: vi.fn<() => Promise<unknown>>(async () => []),
  schedule:
    vi.fn<
      (state: unknown, data: FormData) => Promise<Record<string, unknown>>
    >(),
  upload:
    vi.fn<
      (file: File, onProgress?: (value: number) => void) => Promise<unknown>
    >(),
}))

vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../composition', () => ({
  isYouTubeConfigured: mocks.configured,
  getConnectionDeps: () => ({}),
  getVideoDeps: () => ({}),
}))
vi.mock('../application/connectionUseCases', () => ({
  canManageConnection: (actor: { role: string }) => actor.role === 'admin',
  getConnection: mocks.connection,
}))
vi.mock('../application/videoUseCases', () => ({ listVideos: mocks.videos }))
vi.mock('./youtubeActions', () => ({
  scheduleVideoAction: mocks.schedule,
  cancelVideoAction: vi.fn<() => Promise<unknown>>(),
  retryVideoAction: vi.fn<() => Promise<unknown>>(),
  disconnectAction: vi.fn<() => Promise<unknown>>(),
}))
vi.mock('./uploadVideoFile', () => ({ uploadVideoFile: mocks.upload }))

const formIn = (container: HTMLElement): HTMLFormElement => {
  const form = container.querySelector('form')
  if (!form) throw new Error('No form rendered')
  return form
}

const renderScreen = async (query: Record<string, string> = {}) =>
  render(await YouTubeScreen({ searchParams: query }))

describe('YouTube screen', () => {
  beforeEach(() => {
    mocks.configured.mockReturnValue(true)
    mocks.connection.mockResolvedValue(CONNECTION)
    mocks.videos.mockResolvedValue([])
    mocks.requireUser.mockResolvedValue({ id: 'a', role: 'admin' })
  })

  it('asks for the variables when YouTube is not configured', async () => {
    // Arrange
    mocks.configured.mockReturnValueOnce(false)

    // Act
    await renderScreen()

    // Assert
    expect(screen.getByText(/Faltan YOUTUBE_CLIENT_ID/)).toBeInTheDocument()
    expect(mocks.connection).not.toHaveBeenCalled()
  })

  it('offers to connect when there is no channel', async () => {
    // Arrange
    mocks.connection.mockResolvedValueOnce(null)

    // Act
    await renderScreen({ youtube: 'cancelado' })

    // Assert
    expect(
      screen.getByRole('link', { name: 'Conectar YouTube' }),
    ).toHaveAttribute('href', '/admin/youtube/conectar')
    expect(screen.getByText(/se canceló en Google/)).toBeInTheDocument()
    expect(
      screen.queryByRole('form', { name: 'Programar un video' }),
    ).toBeNull()
    expect(
      screen.getByText('Todavía no hay videos programados'),
    ).toBeInTheDocument()
  })

  it('shows the channel, the form and the queue', async () => {
    // Arrange
    mocks.videos.mockResolvedValueOnce([
      makeVideo({
        title: 'Por subir',
        attempts: 1,
        lastError: 'quotaExceeded',
      }),
      makeVideo({
        id: 'b',
        title: 'Ya en YouTube',
        status: 'scheduled',
        youtubeVideoId: 'yt1',
      }),
    ])

    // Act
    await renderScreen({ youtube: 'conectado' })

    // Assert
    expect(screen.getByText('Conectado')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Programar en YouTube' }),
    ).toBeInTheDocument()
    expect(screen.getByText('quotaExceeded')).toBeInTheDocument()
    expect(screen.getByText(/Intento 2/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Studio/ })).toHaveAttribute(
      'href',
      'https://studio.youtube.com/video/yt1/edit',
    )
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Reintentar' }),
    ).toBeInTheDocument()
  })

  it('tells editors and a revoked channel apart', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ id: 'e', role: 'editor' })
    mocks.connection.mockResolvedValueOnce({
      ...CONNECTION,
      revokedAt: new Date(),
    })

    // Act
    await renderScreen()

    // Assert
    expect(screen.getByText('Hay que conectarlo otra vez')).toBeInTheDocument()
    expect(
      screen.getByText(/Solo una persona administradora/),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Programar en YouTube' }),
    ).toBeNull()
  })
})

describe('schedule video form', () => {
  it('uploads the picked file and sends its fields with the form', async () => {
    // Arrange
    mocks.upload.mockImplementationOnce(async (_file, onProgress) => {
      onProgress?.(40)
      return {
        ok: true,
        file: {
          url: 'https://s.public.blob.vercel-storage.com/youtube/a.mp4',
          pathname: 'youtube/a.mp4',
          filename: 'a.mp4',
          contentType: 'video/mp4',
          sizeBytes: 2 * 1024 * 1024,
        },
      }
    })
    mocks.schedule.mockResolvedValueOnce({
      status: 'success',
      message: 'Video programado.',
    })
    const { container } = render(<ScheduleVideoForm disabled={false} />)
    const input = screen.getByLabelText('Video')

    // Act
    await act(async () => {
      fireEvent.change(input, {
        target: { files: [new File(['x'], 'a.mp4', { type: 'video/mp4' })] },
      })
    })
    await userEvent.type(screen.getByLabelText('Título'), 'Short')
    fireEvent.change(screen.getByLabelText('Publicación (hora de Lima)'), {
      target: { value: '2027-01-09T19:00' },
    })
    await act(async () => {
      fireEvent.submit(formIn(container))
    })

    // Assert
    const sent = mocks.schedule.mock.calls[0]?.[1]
    expect(sent?.get('fileUrl')).toBe(
      'https://s.public.blob.vercel-storage.com/youtube/a.mp4',
    )
    expect(sent?.get('title')).toBe('Short')
    expect(sent?.get('categoryId')).toBe('28')
  })

  it('shows upload and field errors', async () => {
    // Arrange
    mocks.upload.mockResolvedValueOnce({
      ok: false,
      message: 'a.avi no es MP4, MOV ni WebM.',
    })
    mocks.schedule.mockResolvedValueOnce({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: { title: 'Escribe un título.' },
    })
    const { container } = render(<ScheduleVideoForm disabled={false} />)

    // Act
    await act(async () => {
      fireEvent.change(screen.getByLabelText('Video'), {
        target: { files: [new File(['x'], 'a.avi', { type: 'video/avi' })] },
      })
    })
    await act(async () => {
      fireEvent.submit(formIn(container))
    })

    // Assert
    expect(
      screen.getByText('a.avi no es MP4, MOV ni WebM.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Escribe un título.')).toBeInTheDocument()
    expect(screen.getByText('Revisa los campos marcados.')).toBeInTheDocument()
  })
})

describe('confirm action button', () => {
  it('asks first and sends the id with the action', async () => {
    // Arrange
    const action = vi.fn<
      (
        state: unknown,
        data: FormData,
      ) => Promise<{ status: 'success'; message: string }>
    >(async () => ({ status: 'success', message: 'Listo.' }))
    render(
      <ConfirmActionButton
        id="v1"
        action={action}
        label="Cancelar"
        title="¿Cancelar?"
        detail="Detalle"
        confirmLabel="Sí, cancelar"
        pendingLabel="Cancelando…"
        danger
      />,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cancelar' }))

    // Assert
    expect(action.mock.calls[0]?.[1].get('id')).toBe('v1')
  })
})
