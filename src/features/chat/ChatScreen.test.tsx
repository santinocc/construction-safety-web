import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { Recording } from '../../shared/api/replay'
import {
  AskError,
  type AnswerSource,
  type AskRequest,
  type AskResponse,
} from '../../shared/api/types'
import { reply } from '../../test/fixtures'
import { ChatScreen } from './ChatScreen'

// A source that answers with whatever the test gives it, and remembers what it was asked.
function fakeSource(answer: () => Promise<AskResponse>) {
  const ask = vi.fn<(request: AskRequest, signal?: AbortSignal) => Promise<AskResponse>>(() =>
    answer(),
  )
  const source: AnswerSource = { ask }
  return { source, ask }
}

function answering(response: AskResponse) {
  return fakeSource(() => Promise.resolve(response))
}

function box() {
  return screen.getByRole('textbox', { name: 'Your question' })
}

test('asks the question and shows the answer with its sources', async () => {
  const user = userEvent.setup()
  const { source, ask } = answering(
    reply({ citations: ['1926.502(b)(1) (part 1)', '1926.502(b)(1) (part 2)'] }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'How high must the top rail be?')
  await user.click(screen.getByRole('button', { name: 'Send' }))

  expect(await screen.findByText(/must be 42 inches high/)).toBeInTheDocument()
  expect(ask).toHaveBeenCalledWith(
    { question: 'How high must the top rail be?', language: 'en', history: [] },
    expect.any(AbortSignal),
  )
  // Both parts of the section show as one chip, without the internal "(part N)".
  const chips = screen.getAllByText('1926.502(b)(1)')
  expect(chips).toHaveLength(1)
  expect(box()).toHaveValue('')
})

test('Enter sends the question and Shift+Enter adds a line', async () => {
  const user = userEvent.setup()
  const { source, ask } = answering(reply())
  render(<ChatScreen source={source} />)

  await user.type(box(), 'first{Shift>}{Enter}{/Shift}second')
  expect(ask).not.toHaveBeenCalled()
  expect(box()).toHaveValue('first\nsecond')

  await user.keyboard('{Enter}')
  expect(ask).toHaveBeenCalledTimes(1)
  expect(ask.mock.calls[0]?.[0].question).toBe('first\nsecond')
  await screen.findByText(/must be 42 inches high/)
})

test('Enter while a Japanese word is being composed does not send', () => {
  const { source, ask } = answering(reply())
  render(<ChatScreen source={source} />)

  fireEvent.change(box(), { target: { value: '手すり' } })
  fireEvent.keyDown(box(), { key: 'Enter', isComposing: true })

  expect(ask).not.toHaveBeenCalled()
})

test('the Send button is disabled for an empty question', () => {
  const { source } = answering(reply())
  render(<ChatScreen source={source} />)

  expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
})

test('says so when the sources could not be checked', async () => {
  const user = userEvent.setup()
  const { source } = answering(reply({ problems: ['citation not among the sections'] }))
  render(<ChatScreen source={source} />)

  await user.type(box(), 'question{Enter}')

  expect(await screen.findByText(/sources could not be checked/)).toBeInTheDocument()
})

test('shows a refusal with its label', async () => {
  const user = userEvent.setup()
  const { source } = answering(
    reply({ outcome: 'not_covered', text: 'These rules do not cover it.', citations: [] }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'pizza{Enter}')

  expect(await screen.findByText('Not covered by these rules')).toBeInTheDocument()
  expect(screen.getByText('These rules do not cover it.')).toBeInTheDocument()
})

test('shows a checklist as a list with its sections', async () => {
  const user = userEvent.setup()
  const { source } = answering(
    reply({
      outcome: 'checklist',
      text: 'Here is a checklist.',
      citations: [],
      checklist: [
        { text: 'Install guardrails', citation: '1926.502(b) (part 1)' },
        { text: 'Inspect the ladder', citation: '1926.1053(b)' },
      ],
    }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'checklist{Enter}')

  expect(await screen.findByRole('heading', { name: 'Checklist' })).toBeInTheDocument()
  expect(screen.getByText(/Install guardrails/)).toBeInTheDocument()
  expect(screen.getByText('1926.502(b)')).toBeInTheDocument()
})

test('says how long to wait after a rate limit, in the chosen language', async () => {
  const user = userEvent.setup()
  const { source } = answering(
    reply({ outcome: 'rate_limited', text: 'rate limited', retry_after_s: 20, citations: [] }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'question{Enter}')

  expect(await screen.findByText(/Try again in 20 seconds/)).toBeInTheDocument()
})

test.each([
  ['network', /could not be reached/],
  ['server', /had a problem/],
  ['invalid', /could not read/],
])('shows a notice when asking fails with %s', async (kind, message) => {
  const user = userEvent.setup()
  const { source } = fakeSource(() => Promise.reject(new AskError(kind as 'network', 'x')))
  render(<ChatScreen source={source} />)

  await user.type(box(), 'question{Enter}')

  expect(await screen.findByText(message)).toBeInTheDocument()
  // The question stays and the chat can be used again.
  expect(box()).toBeEnabled()
})

test('shows that the assistant is thinking and allows one question at a time', async () => {
  const user = userEvent.setup()
  let finish: (response: AskResponse) => void = () => undefined
  const { source, ask } = fakeSource(
    () =>
      new Promise<AskResponse>((resolve) => {
        finish = resolve
      }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'first{Enter}')
  expect(screen.getByRole('status')).toHaveTextContent('The assistant is thinking…')

  await user.type(box(), 'second{Enter}')
  expect(ask).toHaveBeenCalledTimes(1)

  finish(reply())
  await waitFor(() => {
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})

test('switching language changes the text, starts a new chat and cancels the question in flight', async () => {
  const user = userEvent.setup()
  let finish: (response: AskResponse) => void = () => undefined
  const { source, ask } = fakeSource(
    () =>
      new Promise<AskResponse>((resolve) => {
        finish = resolve
      }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'How high?{Enter}')
  const signal = ask.mock.calls[0]?.[1]
  await user.click(screen.getByRole('button', { name: 'Español' }))

  expect(signal?.aborted).toBe(true)
  expect(document.documentElement.lang).toBe('es')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Asistente de seguridad en la construcción',
  )
  expect(screen.queryByText('How high?')).not.toBeInTheDocument()

  // The old answer arrives late: nobody is waiting for it.
  finish(reply())
  await Promise.resolve()
  expect(screen.queryByText(/must be 42 inches high/)).not.toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: 'Tu pregunta' })).toBeInTheDocument()
})

test('the language buttons say which one is chosen', async () => {
  const user = userEvent.setup()
  const { source } = answering(reply())
  render(<ChatScreen source={source} />)

  expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
  await user.click(screen.getByRole('button', { name: '日本語' }))

  expect(screen.getByRole('button', { name: '日本語' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false')
  expect(document.documentElement.lang).toBe('ja')
})

test('choosing the language that is already chosen changes nothing, even while waiting', async () => {
  const user = userEvent.setup()
  const { source } = fakeSource(() => new Promise<AskResponse>(() => undefined))
  render(<ChatScreen source={source} />)

  await user.type(box(), 'question{Enter}')
  await user.click(screen.getByRole('button', { name: 'English' }))

  expect(screen.getByRole('status')).toHaveTextContent('The assistant is thinking…')
})

test('the replay demo says it is a replay and offers the recorded questions', async () => {
  const user = userEvent.setup()
  const recordings: Recording[] = [
    { language: 'en', question: 'How high is a guardrail?', response: reply() },
  ]
  const { source, ask } = answering(reply())
  render(<ChatScreen source={source} recordings={recordings} />)

  expect(screen.getByText(/Replay demo/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'How high is a guardrail?' }))

  expect(ask).toHaveBeenCalledTimes(1)
  expect(ask.mock.calls[0]?.[0].question).toBe('How high is a guardrail?')
  await screen.findByText(/must be 42 inches high/)
})

test('the live mode has no replay banner', () => {
  const { source } = answering(reply())
  render(<ChatScreen source={source} />)

  expect(screen.queryByText(/Replay demo/)).not.toBeInTheDocument()
})

test('the animal and its mood follow the language and the replies', async () => {
  const user = userEvent.setup()
  const { source } = answering(reply())
  const { container } = render(<ChatScreen source={source} />)
  const avatar = () => container.querySelector('svg.avatar')

  expect(avatar()).toHaveAttribute('data-species', 'beaver')
  expect(avatar()).toHaveAttribute('data-mood', 'idle')

  await user.type(box(), 'question{Enter}')
  await screen.findByText(/must be 42 inches high/)
  expect(avatar()).toHaveAttribute('data-mood', 'happy')

  await user.click(screen.getByRole('button', { name: 'Español' }))
  expect(avatar()).toHaveAttribute('data-species', 'armadillo')
  expect(avatar()).toHaveAttribute('data-mood', 'idle')

  await user.click(screen.getByRole('button', { name: '日本語' }))
  expect(avatar()).toHaveAttribute('data-species', 'tanuki')
})

test('a checklist reply shows its list once: only the title comes from the text', async () => {
  const user = userEvent.setup()
  const { source } = answering(
    reply({
      outcome: 'checklist',
      text: 'Ladder Checklist\n- Extend the rails (1926.1053(b)(1))',
      citations: [],
      checklist: [{ text: 'Extend the rails', citation: '1926.1053(b)(1)' }],
    }),
  )
  render(<ChatScreen source={source} />)

  await user.type(box(), 'checklist{Enter}')

  expect(await screen.findByText('Ladder Checklist')).toBeInTheDocument()
  expect(screen.getAllByText(/Extend the rails/)).toHaveLength(1)
})
