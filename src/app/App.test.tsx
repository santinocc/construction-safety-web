import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App'

test('shows the name of the assistant as the page heading', () => {
  render(<App />)

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Construction Safety Assistant',
  )
})
