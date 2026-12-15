import type { User } from '@modules/auth'

import type * as MediaUseCases from '../application/mediaUseCases'
import {
  deleteMediaAction,
  registerUploadAction,
  replaceMediaAction,
  updateAltTextAction,
} from './mediaActions'

type UseCases = typeof MediaUseCases

const EDITOR: User = {
  id: 'editor-1',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}
const MEDIA_ID = '1f6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'
const UPLOAD = {
  url: 'https://s.public.blob.vercel-storage.com/a.webp',
  filename: 'a.webp',
  width: 10,
  height: 10,
}

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  requireUser: vi.fn<() => Promise<User>>(),
  useCases: {
    registerUpload: vi.fn<UseCases['registerUpload']>(),
    replaceMediaFile: vi.fn<UseCases['replaceMediaFile']>(),
    updateAltText: vi.fn<UseCases['updateAltText']>(),
    deleteMedia: vi.fn<UseCases['deleteMedia']>(),
  },
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../application/mediaUseCases', () => mocks.useCases)
vi.mock('../composition', () => ({ getMediaDeps: () => ({}) }))

const IDLE = { status: 'idle' } as const

const formData = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('media actions', () => {
  beforeEach(() => {
    mocks.requireUser.mockResolvedValue(EDITOR)
  })

  it('registers an upload for the signed-in person', async () => {
    // Arrange
    mocks.useCases.registerUpload.mockResolvedValue({
      ok: true,
      value: {
        id: MEDIA_ID,
        url: UPLOAD.url,
        pathname: 'a.webp',
        filename: 'a.webp',
        contentType: 'image/webp',
        sizeBytes: 10,
        width: 10,
        height: 10,
        altText: '',
        uploadedBy: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    })

    // Act
    const result = await registerUploadAction(UPLOAD)

    // Assert
    expect(result).toEqual({
      ok: true,
      asset: {
        id: MEDIA_ID,
        url: UPLOAD.url,
        filename: 'a.webp',
        altText: '',
        width: 10,
        height: 10,
      },
    })
    expect(mocks.useCases.registerUpload).toHaveBeenCalledWith(
      {},
      { ...UPLOAD, uploadedById: EDITOR.id },
    )
  })

  it('explains why an upload was rejected', async () => {
    // Arrange
    mocks.useCases.registerUpload.mockResolvedValue({
      ok: false,
      error: { code: 'TOO_LARGE' },
    })

    // Act
    const result = await registerUploadAction(UPLOAD)

    // Assert
    expect(result).toEqual({
      ok: false,
      message: expect.stringContaining('8 MB'),
    })
  })

  it('ignores malformed uploads', async () => {
    // Arrange
    const malformed = { ...UPLOAD, url: 'no' }

    // Act
    const result = await registerUploadAction(malformed)

    // Assert
    expect(result.ok).toBe(false)
    expect(mocks.useCases.registerUpload).not.toHaveBeenCalled()
  })

  it('replaces a file and refreshes the whole site', async () => {
    // Arrange
    mocks.useCases.replaceMediaFile.mockResolvedValue({
      ok: true,
      value: undefined,
    })

    // Act
    const result = await replaceMediaAction({ ...UPLOAD, id: MEDIA_ID })

    // Assert
    expect(result).toEqual({ ok: true, id: MEDIA_ID })
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('reports a failed replacement', async () => {
    // Arrange
    mocks.useCases.replaceMediaFile.mockResolvedValue({
      ok: false,
      error: { code: 'MEDIA_NOT_FOUND' },
    })

    // Act
    const results = [
      await replaceMediaAction({ ...UPLOAD, id: MEDIA_ID }),
      await replaceMediaAction({ ...UPLOAD, id: 'bad' }),
    ]

    // Assert
    expect(results.every((result) => !result.ok)).toBe(true)
  })

  it('saves the alternative text', async () => {
    // Arrange
    mocks.useCases.updateAltText.mockResolvedValue({ ok: true, value: 'x' })

    // Act
    const state = await updateAltTextAction(
      IDLE,
      formData({ id: MEDIA_ID, altText: 'Logo de Almazen' }),
    )

    // Assert
    expect(state.status).toBe('success')
  })

  it('shows field and lookup errors for the alternative text', async () => {
    // Arrange
    mocks.useCases.updateAltText.mockResolvedValue({
      ok: false,
      error: { code: 'MEDIA_NOT_FOUND' },
    })

    // Act
    const tooLong = await updateAltTextAction(
      IDLE,
      formData({ id: MEDIA_ID, altText: 'a'.repeat(161) }),
    )
    const missing = await updateAltTextAction(
      IDLE,
      formData({ id: MEDIA_ID, altText: 'ok' }),
    )

    // Assert
    expect(tooLong.fieldErrors?.['altText']).toContain('160')
    expect(missing.status).toBe('error')
  })

  it('deletes an image', async () => {
    // Arrange
    mocks.useCases.deleteMedia.mockResolvedValue({ ok: true, value: undefined })

    // Act
    const state = await deleteMediaAction(IDLE, formData({ id: MEDIA_ID }))

    // Assert
    expect(state).toEqual({ status: 'success', message: 'Imagen borrada.' })
  })

  it('explains why an image cannot be deleted', async () => {
    // Arrange
    mocks.useCases.deleteMedia.mockResolvedValue({
      ok: false,
      error: { code: 'IN_USE', references: 2 },
    })

    // Act
    const inUse = await deleteMediaAction(IDLE, formData({ id: MEDIA_ID }))
    const invalid = await deleteMediaAction(IDLE, formData({ id: 'x' }))

    // Assert
    expect(inUse.message).toContain('Reemplázala')
    expect(invalid.status).toBe('error')
  })
})
