import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// The site is served from https://santinocc.github.io/construction-safety-web/ once built, and
// from / while developing. In development, /api goes to `csrag serve` on this computer, so the
// browser only talks to one address and no cross-origin request is needed.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/construction-safety-web/' : '/',
  plugins: [react()],
  server: {
    // `csrag serve` listens on 8000 unless told otherwise; API_URL points elsewhere if that port is taken.
    proxy: { '/api': process.env.API_URL ?? 'http://127.0.0.1:8000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
}))
