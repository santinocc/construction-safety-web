// The shapes the chat sends and receives. They mirror the API in construction-safety-rag
// (src/construction_safety_rag/api.py).

export const LANGUAGES = ['en', 'es', 'ja'] as const
export type Language = (typeof LANGUAGES)[number]

// What kind of reply it is. The avatar's mood comes from this, so no extra model call is needed.
export const OUTCOMES = [
  'answered',
  'not_covered',
  'ask_user',
  'checklist',
  'rate_limited',
  'error',
] as const
export type Outcome = (typeof OUTCOMES)[number]

export interface HistoryMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ChecklistEntry {
  text: string
  citation: string
}

export interface AskRequest {
  question: string
  language: Language
  // What the last reply sent back as `history`. Used to follow up on a question the agent asked.
  history: HistoryMessage[]
}

export interface AskResponse {
  outcome: Outcome
  language: Language
  text: string // the answer, the refusal, the question for the user or the error
  citations: string[]
  // What could not be checked (for example a citation that was not among the sections sent).
  // A reply with problems should not be trusted, and the chat says so.
  problems: string[]
  checklist: ChecklistEntry[]
  retry_after_s: number | null // only for rate_limited
  history: HistoryMessage[] // send it back with the next question
}

// Why asking failed. The chat shows a different message for each kind.
export type AskErrorKind =
  | 'network' // the server could not be reached
  | 'server' // the server answered with an error status
  | 'invalid' // the server answered with something that is not a reply
  | 'not_recorded' // replay mode only: this question was never recorded

export class AskError extends Error {
  readonly kind: AskErrorKind

  constructor(kind: AskErrorKind, message: string) {
    super(message)
    this.name = 'AskError'
    this.kind = kind
  }
}

// Where answers come from. The live source asks the API; the replay source plays back recorded
// answers. The rest of the app does not know which one it has.
export interface AnswerSource {
  ask(request: AskRequest, signal?: AbortSignal): Promise<AskResponse>
}
