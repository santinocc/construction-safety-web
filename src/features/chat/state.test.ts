import { describe, expect, test } from 'vitest'
import { reply } from '../../test/fixtures'
import {
  chatReducer,
  initialState,
  lastQuestion,
  moodOf,
  requestFor,
  type ChatAction,
  type ChatState,
} from './state'

function run(actions: ChatAction[], from: ChatState = initialState()): ChatState {
  return actions.reduce(chatReducer, from)
}

const asking: ChatAction = { type: 'question_sent', question: 'How high must the top rail be?' }

describe('sending a question', () => {
  test('adds the question, waits for the reply and trims the spaces', () => {
    const state = run([{ type: 'question_sent', question: '  How high?  ' }])

    expect(state.messages).toEqual([{ id: 1, role: 'user', text: 'How high?' }])
    expect(state.waiting).toBe(true)
  })

  test('an empty question is ignored', () => {
    expect(run([{ type: 'question_sent', question: '   ' }])).toEqual(initialState())
  })

  test('a second question while waiting is ignored', () => {
    const state = run([asking, { type: 'question_sent', question: 'And on a ladder?' }])

    expect(state.messages).toHaveLength(1)
  })

  test('every message gets its own id', () => {
    const state = run([asking, { type: 'reply_received', reply: reply() }, asking])

    expect(state.messages.map((message) => message.id)).toEqual([1, 2, 3])
  })
})

describe('receiving a reply', () => {
  test('adds it, keeps its history for the next question and stops waiting', () => {
    const received = reply()

    const state = run([asking, { type: 'reply_received', reply: received }])

    expect(state.messages.at(-1)).toEqual({ id: 2, role: 'assistant', reply: received })
    expect(state.history).toEqual(received.history)
    expect(state.waiting).toBe(false)
  })

  test('a reply nobody is waiting for is dropped', () => {
    const state = run([{ type: 'reply_received', reply: reply() }])

    expect(state).toEqual(initialState())
  })

  test('a reply in another language than the chat is dropped', () => {
    const state = run([asking, { type: 'reply_received', reply: reply({ language: 'ja' }) }])

    expect(state.waiting).toBe(true)
    expect(state.messages).toHaveLength(1)
  })
})

describe('a failure', () => {
  test('adds a notice, stops waiting and keeps the history it had', () => {
    const before = run([asking, { type: 'reply_received', reply: reply() }])

    const state = run(
      [asking, { type: 'failed', kind: 'network', detail: 'could not be reached' }],
      before,
    )

    expect(state.messages.at(-1)).toMatchObject({ role: 'notice', kind: 'network' })
    expect(state.waiting).toBe(false)
    expect(state.history).toEqual(before.history)
  })

  test('a failure nobody is waiting for is dropped', () => {
    expect(run([{ type: 'failed', kind: 'server', detail: 'x' }])).toEqual(initialState())
  })
})

describe('the language', () => {
  test('changing it starts a new conversation, with nothing remembered', () => {
    const before = run([asking, { type: 'reply_received', reply: reply() }])

    const state = chatReducer(before, { type: 'language_changed', language: 'ja' })

    expect(state).toEqual(initialState('ja'))
  })

  test('choosing the same language keeps the conversation', () => {
    const before = run([asking, { type: 'reply_received', reply: reply() }])

    expect(chatReducer(before, { type: 'language_changed', language: 'en' })).toBe(before)
  })

  test('changing it while waiting drops the pending reply', () => {
    const state = run([
      asking,
      { type: 'language_changed', language: 'es' },
      { type: 'reply_received', reply: reply({ language: 'en' }) },
    ])

    expect(state).toEqual(initialState('es'))
  })
})

describe('requestFor', () => {
  test('has the question, the language and the history of the last reply', () => {
    const state = run([asking, { type: 'reply_received', reply: reply() }])

    expect(requestFor(state, ' And on a ladder? ')).toEqual({
      question: 'And on a ladder?',
      language: 'en',
      history: reply().history,
    })
  })
})

describe('lastQuestion', () => {
  test('is the last thing the user asked, and nothing at the start', () => {
    expect(lastQuestion(initialState())).toBeUndefined()
    expect(lastQuestion(run([asking, { type: 'reply_received', reply: reply() }]))).toBe(
      'How high must the top rail be?',
    )
  })
})

describe('moodOf', () => {
  test('is idle at the start and after the user has just typed', () => {
    expect(moodOf(initialState())).toBe('idle')
  })

  test('is thinking while the reply is awaited', () => {
    expect(moodOf(run([asking]))).toBe('thinking')
  })

  test('follows the outcome of the last reply', () => {
    const state = run([asking, { type: 'reply_received', reply: reply({ outcome: 'ask_user' }) }])

    expect(moodOf(state)).toBe('curious')
  })

  test('is tired after a failure, but calm when a replay question was not recorded', () => {
    const network = run([asking, { type: 'failed', kind: 'network', detail: 'x' }])
    const unrecorded = run([asking, { type: 'failed', kind: 'not_recorded', detail: 'x' }])

    expect(moodOf(network)).toBe('tired')
    expect(moodOf(unrecorded)).toBe('idle')
  })

  test('is happy again after a good reply that follows a bad one', () => {
    const state = run([
      asking,
      { type: 'reply_received', reply: reply({ outcome: 'rate_limited' }) },
      asking,
      { type: 'reply_received', reply: reply() },
    ])

    expect(moodOf(state)).toBe('happy')
  })
})
