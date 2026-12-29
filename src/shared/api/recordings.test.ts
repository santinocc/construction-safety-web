import { expect, test } from 'vitest'
import { reply } from '../../test/fixtures'
import { parseRecordings } from './recordings'
import { AskError } from './types'

const good = { language: 'en', question: 'How high?', source: 'live', response: reply() }

test('accepts a valid recording and keeps its optional parts', () => {
  const [recording] = parseRecordings([{ ...good, after: 'Which one?' }])

  expect(recording).toMatchObject({ language: 'en', question: 'How high?', after: 'Which one?' })
  expect(recording?.source).toBe('live')
})

test('a recording without the optional parts has no such keys', () => {
  const [recording] = parseRecordings([{ language: 'en', question: 'q', response: reply() }])

  expect(recording).not.toHaveProperty('after')
  expect(recording).not.toHaveProperty('source')
})

test.each([
  ['not a list', {}],
  ['an item that is not an object', ['text']],
  ['an unknown language', [{ ...good, language: 'fr' }]],
  ['an empty question', [{ ...good, question: ' ' }]],
  ['an "after" that is not text', [{ ...good, after: 3 }]],
  ['an unknown source', [{ ...good, source: 'invented' }]],
  ['a reply that is not valid', [{ ...good, response: { outcome: 'answered' } }]],
  ['a reply in another language', [{ ...good, response: reply({ language: 'ja' }) }]],
])('refuses %s', (_name, data) => {
  expect(() => parseRecordings(data)).toThrow(AskError)
})
