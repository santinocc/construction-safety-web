import type {
  AskErrorKind,
  AskRequest,
  AskResponse,
  HistoryMessage,
  Language,
} from '../../shared/api/types'
import { moodOfReply, type Mood } from './mood'

// One line of the conversation. A "notice" is something that went wrong on this side of the
// network (the server could not be reached, a replay question was not recorded), as opposed to
// an assistant reply that reports an error.
export type ChatMessage =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'assistant'; reply: AskResponse }
  | { id: number; role: 'notice'; kind: AskErrorKind; detail: string }

export interface ChatState {
  language: Language
  messages: ChatMessage[]
  // What the last reply sent back, to follow up on a question the assistant asked.
  history: HistoryMessage[]
  waiting: boolean
  nextId: number
}

export type ChatAction =
  | { type: 'language_changed'; language: Language }
  | { type: 'question_sent'; question: string }
  | { type: 'reply_received'; reply: AskResponse }
  | { type: 'failed'; kind: AskErrorKind; detail: string }

export function initialState(language: Language = 'en'): ChatState {
  return { language, messages: [], history: [], waiting: false, nextId: 1 }
}

// Omit on a union would merge its members, so it is applied to each member.
type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never

function add(state: ChatState, message: WithoutId<ChatMessage>): ChatMessage[] {
  return [...state.messages, { ...message, id: state.nextId }]
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'language_changed':
      // Another language is another rulebook (and the agent only remembers English), so it is
      // a new conversation.
      return action.language === state.language ? state : initialState(action.language)

    case 'question_sent': {
      const question = action.question.trim()
      if (state.waiting || question === '') return state
      return {
        ...state,
        messages: add(state, { role: 'user', text: question }),
        waiting: true,
        nextId: state.nextId + 1,
      }
    }

    case 'reply_received':
      // A reply nobody is waiting for (the language changed meanwhile) is dropped.
      if (!state.waiting || action.reply.language !== state.language) return state
      return {
        ...state,
        messages: add(state, { role: 'assistant', reply: action.reply }),
        history: action.reply.history,
        waiting: false,
        nextId: state.nextId + 1,
      }

    case 'failed':
      if (!state.waiting) return state
      return {
        ...state,
        messages: add(state, { role: 'notice', kind: action.kind, detail: action.detail }),
        waiting: false,
        nextId: state.nextId + 1,
      }
  }
}

export function requestFor(state: ChatState, question: string): AskRequest {
  return { question: question.trim(), language: state.language, history: state.history }
}

// The question the user asked last, or undefined at the start.
export function lastQuestion(state: ChatState): string | undefined {
  for (let i = state.messages.length - 1; i >= 0; i--) {
    const message = state.messages[i]
    if (message?.role === 'user') return message.text
  }
  return undefined
}

export function moodOf(state: ChatState): Mood {
  if (state.waiting) return 'thinking'
  const last = state.messages.at(-1)
  if (last === undefined || last.role === 'user') return 'idle'
  if (last.role === 'assistant') return moodOfReply(last.reply)
  // A replay question that was not recorded is not the assistant's failure: it stays calm.
  return last.kind === 'not_recorded' ? 'idle' : 'tired'
}
