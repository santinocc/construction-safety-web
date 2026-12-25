import { describe, expect, test } from 'vitest'
import { reply } from '../../test/fixtures'
import { moodOfReply } from './mood'

describe('moodOfReply', () => {
  test.each([
    ['answered', 'happy'],
    ['not_covered', 'shrugging'],
    ['ask_user', 'curious'],
    ['checklist', 'clipboard'],
    ['rate_limited', 'tired'],
    ['error', 'tired'],
  ] as const)('%s gives %s', (outcome, mood) => {
    expect(moodOfReply(reply({ outcome }))).toBe(mood)
  })

  test('an answer whose sources could not be checked is not happy: it shrugs', () => {
    const unchecked = reply({ problems: ['it cites sections that were not in the text sent'] })

    expect(moodOfReply(unchecked)).toBe('shrugging')
  })

  test('so does a checklist with problems', () => {
    expect(moodOfReply(reply({ outcome: 'checklist', problems: ['x'] }))).toBe('shrugging')
  })

  test('a question for the user stays curious even if it has a problem listed', () => {
    expect(moodOfReply(reply({ outcome: 'ask_user', problems: ['x'] }))).toBe('curious')
  })
})
