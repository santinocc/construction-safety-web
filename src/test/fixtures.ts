import type { AskResponse } from '../shared/api/types'

// A valid reply, with whatever a test wants to change.
export function reply(changes: Partial<AskResponse> = {}): AskResponse {
  return {
    outcome: 'answered',
    language: 'en',
    text: 'The top rail must be 42 inches high, plus or minus 3 inches.',
    citations: ['1926.502(b)(1)'],
    problems: [],
    checklist: [],
    retry_after_s: null,
    history: [
      { role: 'user', content: 'How high must the top rail be?' },
      { role: 'assistant', content: 'The top rail must be 42 inches high.' },
    ],
    ...changes,
  }
}
