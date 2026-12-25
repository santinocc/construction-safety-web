import { expect, test } from 'vitest'
import type { Recording } from '../../shared/api/replay'
import { reply } from '../../test/fixtures'
import { chatReducer, initialState } from './state'
import { suggestionsFor } from './suggestions'

const recordings: Recording[] = [
  { language: 'en', question: 'How high is a guardrail?', response: reply() },
  { language: 'en', question: 'What about scaffolds?', response: reply() },
  {
    language: 'es',
    question: '¿Qué altura tiene una baranda?',
    response: reply({ language: 'es' }),
  },
  {
    language: 'en',
    question: 'I mean a suspension scaffold',
    after: 'What about scaffolds?',
    response: reply(),
  },
]

test('at the start it offers the questions that begin a conversation, in the chosen language', () => {
  expect(suggestionsFor(initialState('en'), recordings)).toEqual([
    'How high is a guardrail?',
    'What about scaffolds?',
  ])
  expect(suggestionsFor(initialState('es'), recordings)).toEqual(['¿Qué altura tiene una baranda?'])
})

test('after the assistant asked something it offers the recorded follow-up', () => {
  let state = chatReducer(initialState('en'), {
    type: 'question_sent',
    question: 'What about scaffolds?',
  })
  state = chatReducer(state, {
    type: 'reply_received',
    reply: reply({ outcome: 'ask_user', text: 'Which scaffold?' }),
  })

  expect(suggestionsFor(state, recordings)).toEqual(['I mean a suspension scaffold'])
})

test('after a plain answer it offers the starters again', () => {
  let state = chatReducer(initialState('en'), {
    type: 'question_sent',
    question: 'How high is a guardrail?',
  })
  state = chatReducer(state, { type: 'reply_received', reply: reply() })

  expect(suggestionsFor(state, recordings)).toHaveLength(2)
})

test('an ask with no recorded follow-up falls back to the starters', () => {
  let state = chatReducer(initialState('en'), {
    type: 'question_sent',
    question: 'How high is a guardrail?',
  })
  state = chatReducer(state, { type: 'reply_received', reply: reply({ outcome: 'ask_user' }) })

  expect(suggestionsFor(state, recordings)).toHaveLength(2)
})
