import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Testing Library only cleans up after each test by itself when Vitest runs with globals. Here
// it does not, so without this every test would see the screens of the tests before it.
afterEach(() => {
  cleanup()
})
