import {
  AskError,
  LANGUAGES,
  OUTCOMES,
  type AskResponse,
  type ChecklistEntry,
  type HistoryMessage,
  type Language,
  type Outcome,
} from './types'

// Data from a server is `unknown` until it is checked. These functions check it, so the rest of
// the app can trust the types instead of hoping the server sent what it should.

function fail(what: string): never {
  throw new AskError('invalid', `the reply is not valid: ${what}`)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(record: Record<string, unknown>, key: string): string {
  const value = record[key]
  if (typeof value !== 'string') fail(`"${key}" should be text`)
  return value
}

function list(record: Record<string, unknown>, key: string): unknown[] {
  const value = record[key]
  if (!Array.isArray(value)) fail(`"${key}" should be a list`)
  return value as unknown[]
}

function texts(record: Record<string, unknown>, key: string): string[] {
  return list(record, key).map((item) => {
    if (typeof item !== 'string') fail(`"${key}" should only hold text`)
    return item
  })
}

function oneOf<T extends string>(
  record: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
): T {
  const value = text(record, key)
  const found = allowed.find((option) => option === value)
  if (found === undefined) fail(`"${key}" is "${value}", which is not known`)
  return found
}

function checklist(record: Record<string, unknown>): ChecklistEntry[] {
  return list(record, 'checklist').map((item) => {
    if (!isRecord(item)) fail('a checklist item should be an object')
    return { text: text(item, 'text'), citation: text(item, 'citation') }
  })
}

function history(record: Record<string, unknown>): HistoryMessage[] {
  return list(record, 'history').map((item) => {
    if (!isRecord(item)) fail('a history message should be an object')
    return {
      role: oneOf(item, 'role', ['user', 'assistant'] as const),
      content: text(item, 'content'),
    }
  })
}

function retryAfter(record: Record<string, unknown>): number | null {
  const value = record.retry_after_s
  if (value === null) return null
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    fail('"retry_after_s" should be a number or null')
  }
  return value
}

export function parseAskResponse(data: unknown): AskResponse {
  if (!isRecord(data)) fail('it should be an object')
  const outcome: Outcome = oneOf(data, 'outcome', OUTCOMES)
  const language: Language = oneOf(data, 'language', LANGUAGES)
  return {
    outcome,
    language,
    text: text(data, 'text'),
    citations: texts(data, 'citations'),
    problems: texts(data, 'problems'),
    checklist: checklist(data),
    retry_after_s: retryAfter(data),
    history: history(data),
  }
}
