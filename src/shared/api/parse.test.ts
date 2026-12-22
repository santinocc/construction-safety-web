import { describe, expect, test } from 'vitest'
import { reply } from '../../test/fixtures'
import { parseAskResponse } from './parse'
import { AskError } from './types'

describe('parseAskResponse', () => {
  test('accepts a valid reply and returns it unchanged', () => {
    const valid = reply({
      outcome: 'checklist',
      checklist: [{ text: 'Top rail 42 inches', citation: '1926.502(b)(1)' }],
    })

    expect(parseAskResponse(JSON.parse(JSON.stringify(valid)))).toEqual(valid)
  })

  test('accepts the wait of a rate limit', () => {
    const limited = reply({ outcome: 'rate_limited', retry_after_s: 58 })

    expect(parseAskResponse(limited).retry_after_s).toBe(58)
  })

  test.each([
    ['not an object', 'hello'],
    ['null', null],
    ['a list', []],
    ['an unknown outcome', { ...reply(), outcome: 'happy' }],
    ['an unknown language', { ...reply(), language: 'fr' }],
    ['text that is a number', { ...reply(), text: 5 }],
    ['no text', { ...reply(), text: undefined }],
    ['citations that are not a list', { ...reply(), citations: '1926.1' }],
    ['a citation that is not text', { ...reply(), citations: [1926] }],
    ['problems that are not text', { ...reply(), problems: [null] }],
    ['a checklist item without its section', { ...reply(), checklist: [{ text: 'x' }] }],
    ['a checklist item that is not an object', { ...reply(), checklist: ['x'] }],
    ['a negative wait', { ...reply(), retry_after_s: -1 }],
    ['a wait that is text', { ...reply(), retry_after_s: '58' }],
    [
      'a history message from the system',
      { ...reply(), history: [{ role: 'system', content: 'x' }] },
    ],
    ['a history message without content', { ...reply(), history: [{ role: 'user' }] }],
  ])('rejects %s', (_name, data) => {
    expect(() => parseAskResponse(data)).toThrow(AskError)
    try {
      parseAskResponse(data)
    } catch (error) {
      expect(error).toMatchObject({ kind: 'invalid' })
    }
  })
})
