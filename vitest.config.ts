import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const fromRoot = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@app': fromRoot('./src/app'),
      '@modules': fromRoot('./src/modules'),
      '@shared': fromRoot('./src/shared'),
      'server-only': fromRoot('./src/test/server-only.ts'),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/index.ts',
        'src/test/**',
        'src/app/**',
        'src/shared/styles/fonts.ts',
        // Wiring and database adapters: covered by integration tests once a test database exists.
        'src/**/composition.ts',
        'src/**/*.schema.ts',
        'src/**/drizzle*.ts',
        'src/shared/infrastructure/database/**',
        'src/proxy.ts',
      ],
    },
  },
})
