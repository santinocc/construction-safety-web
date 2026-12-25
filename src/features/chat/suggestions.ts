import { suggestedQuestions, type Recording } from '../../shared/api/replay'
import { lastQuestion, type ChatState } from './state'

// The questions to offer in the replay demo. At the start, and after any reply, the ones that
// start a conversation. After the assistant asked something, the follow-ups to that question.
export function suggestionsFor(state: ChatState, recordings: readonly Recording[]): string[] {
  const last = state.messages.at(-1)
  const asked = last?.role === 'assistant' && last.reply.outcome === 'ask_user'
  const previous = asked ? lastQuestion(state) : undefined
  const followUps = suggestedQuestions(recordings, state.language, previous)
  // If an ask has no recorded follow-up, the starters are better than nothing.
  return followUps.length > 0 || previous === undefined
    ? followUps
    : suggestedQuestions(recordings, state.language)
}
