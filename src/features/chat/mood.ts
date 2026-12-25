import type { AskResponse, Outcome } from '../../shared/api/types'

// What the avatar looks like. The mood comes from what the assistant reported (the outcome of
// its last reply), never from a second model call.
export const MOODS = [
  'idle',
  'thinking',
  'happy',
  'shrugging',
  'curious',
  'clipboard',
  'tired',
] as const
export type Mood = (typeof MOODS)[number]

const BY_OUTCOME: Record<Outcome, Mood> = {
  answered: 'happy',
  not_covered: 'shrugging',
  ask_user: 'curious',
  checklist: 'clipboard',
  rate_limited: 'tired',
  error: 'tired',
}

// An answer whose sources could not be checked must not make the avatar look sure of itself:
// it shrugs, like for a question the rules do not cover.
export function moodOfReply(reply: AskResponse): Mood {
  const unchecked = reply.problems.length > 0
  if (unchecked && (reply.outcome === 'answered' || reply.outcome === 'checklist')) {
    return 'shrugging'
  }
  return BY_OUTCOME[reply.outcome]
}
