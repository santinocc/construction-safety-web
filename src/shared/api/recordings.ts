import { parseAskResponse } from './parse'
import { RECORDING_SOURCES, type Recording } from './replay'
import { AskError, LANGUAGES } from './types'

function fail(index: number, what: string): never {
  throw new AskError('invalid', `recording ${index} is not valid: ${what}`)
}

// The recordings come from a JSON file, so they are `unknown` until checked, like a server's
// reply: each response goes through the same parser as a live one.
export function parseRecordings(data: unknown): Recording[] {
  if (!Array.isArray(data)) throw new AskError('invalid', 'the recordings should be a list')
  return data.map((item: unknown, index) => {
    if (typeof item !== 'object' || item === null) return fail(index, 'it should be an object')
    const entry = item as Record<string, unknown>
    const { language, question, after, source } = entry
    if (typeof language !== 'string' || !(LANGUAGES as readonly string[]).includes(language)) {
      return fail(index, '"language" should be en, es or ja')
    }
    if (typeof question !== 'string' || question.trim() === '') {
      return fail(index, '"question" should be text')
    }
    if (after !== undefined && typeof after !== 'string')
      return fail(index, '"after" should be text')
    if (
      source !== undefined &&
      !(typeof source === 'string' && (RECORDING_SOURCES as readonly string[]).includes(source))
    ) {
      return fail(index, '"source" should be live, eval trace or simulated')
    }
    const response = parseAskResponse(entry.response)
    if (response.language !== language) return fail(index, 'the reply is in another language')
    return {
      language,
      question,
      response,
      ...(after === undefined ? {} : { after }),
      ...(source === undefined ? {} : { source: source as Recording['source'] }),
    }
  })
}
