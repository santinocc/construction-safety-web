import { describe, expect, test } from 'vitest'
import { displayCitation, displayCitations } from './citations'

describe('displayCitation', () => {
  test.each([
    ['1926.502(c) (part 1)', '1926.502(c)'],
    ['第563条第1項 (part 12)', '第563条第1項'],
    ['1926.502(b)(1)', '1926.502(b)(1)'],
    ['  1926.502(b)(1)  ', '1926.502(b)(1)'],
  ])('%s is shown as %s', (citation, shown) => {
    expect(displayCitation(citation)).toBe(shown)
  })

  test('only a part at the end is removed', () => {
    expect(displayCitation('part (part 2) of 1926.1')).toBe('part (part 2) of 1926.1')
  })
})

describe('displayCitations', () => {
  test('shows each section once, in order, even when it was cited by two parts', () => {
    expect(
      displayCitations(['1926.502(c) (part 1)', '1926.451(g)(4)', '1926.502(c) (part 2)']),
    ).toEqual(['1926.502(c)', '1926.451(g)(4)'])
  })
})
