import { z } from 'zod'

import { parseEnv, readAppEnv, readBlobEnv, readYouTubeEnv } from './env'

describe('env', () => {
  describe('parseEnv', () => {
    it('returns the parsed values when the source is valid', () => {
      // Arrange
      const schema = z.object({ SMTP_PORT: z.coerce.number() })

      // Act
      const env = parseEnv(schema, { SMTP_PORT: '465' })

      // Assert
      expect(env).toEqual({ SMTP_PORT: 465 })
    })

    it('throws an error naming the invalid variable', () => {
      // Arrange
      const schema = z.object({ DATABASE_URL: z.url() })

      // Act
      const act = (): unknown => parseEnv(schema, { DATABASE_URL: 'nope' })

      // Assert
      expect(act).toThrow(/DATABASE_URL/)
    })
  })

  describe('readAppEnv', () => {
    it('uses APP_URL when it is set', () => {
      // Arrange
      const source = {
        APP_URL: 'https://navike21.com',
        VERCEL_PROJECT_PRODUCTION_URL: 'navike21-web.vercel.app',
      }

      // Act
      const env = readAppEnv(source)

      // Assert
      expect(env.appUrl.href).toBe('https://navike21.com/')
    })

    it('falls back to the Vercel production URL', () => {
      // Arrange
      const source = {
        VERCEL_PROJECT_PRODUCTION_URL: 'navike21-web.vercel.app',
      }

      // Act
      const env = readAppEnv(source)

      // Assert
      expect(env.appUrl.href).toBe('https://navike21-web.vercel.app/')
    })

    it('uses the branch URL on a Vercel preview', () => {
      // Arrange
      const source = {
        VERCEL_ENV: 'preview',
        VERCEL_BRANCH_URL:
          'navike21-git-feature-admin-auth-navike21.vercel.app',
        VERCEL_PROJECT_PRODUCTION_URL: 'navike21.com',
      }

      // Act
      const env = readAppEnv(source)

      // Assert
      expect(env.appUrl.href).toBe(
        'https://navike21-git-feature-admin-auth-navike21.vercel.app/',
      )
      expect(env.publicUrl.href).toBe('https://navike21.com/')
    })

    it('falls back to localhost when nothing is set', () => {
      // Arrange
      const source = {}

      // Act
      const env = readAppEnv(source)

      // Assert
      expect(env.appUrl.href).toBe('http://localhost:3000/')
    })
  })

  describe('readBlobEnv', () => {
    it('derives the public host from the store token', () => {
      // Arrange
      const source = { BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_AbC123_secret' }

      // Act
      const env = readBlobEnv(source)

      // Assert
      expect(env.publicHost).toBe('abc123.public.blob.vercel-storage.com')
    })

    it('rejects a token without a store id', () => {
      // Arrange
      const source = { BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_' }

      // Act
      const reading = () => readBlobEnv(source)

      // Assert
      expect(reading).toThrow('BLOB_READ_WRITE_TOKEN')
    })
  })
})

describe('readYouTubeEnv', () => {
  it('returns the three YouTube variables once all are set', () => {
    // Arrange
    const source = {
      YOUTUBE_CLIENT_ID: 'id.apps.googleusercontent.com',
      YOUTUBE_CLIENT_SECRET: 'secret',
      YOUTUBE_TOKEN_KEY: Buffer.alloc(32, 1).toString('base64'),
    }

    // Act
    const env = readYouTubeEnv(source)

    // Assert
    expect(env).toEqual(source)
  })

  it('returns null while one is missing or the key is not base64', () => {
    // Act & Assert
    expect(readYouTubeEnv({ YOUTUBE_CLIENT_ID: 'id' })).toBeNull()
    expect(
      readYouTubeEnv({
        YOUTUBE_CLIENT_ID: 'id',
        YOUTUBE_CLIENT_SECRET: 'secret',
        YOUTUBE_TOKEN_KEY: 'not base64!',
      }),
    ).toBeNull()
  })
})
