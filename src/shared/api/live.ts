import { parseAskResponse } from './parse'
import { AskError, type AnswerSource, type AskRequest, type AskResponse } from './types'

// Asks the API (`csrag serve` in the construction-safety-rag repo). In development the Vite
// server forwards /api to it, so the browser only talks to its own address.
export function createLiveSource(
  baseUrl = '',
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): AnswerSource {
  return {
    async ask(request: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
      let response: Response
      try {
        response = await fetchImpl(`${baseUrl}/api/ask`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(request),
          signal,
        })
      } catch (error) {
        // A request that the page cancelled is not a network failure: let the caller see it.
        if (error instanceof DOMException && error.name === 'AbortError') throw error
        throw new AskError('network', 'the assistant could not be reached')
      }
      if (!response.ok) {
        throw new AskError('server', `the assistant answered with status ${response.status}`)
      }
      let data: unknown
      try {
        data = await response.json()
      } catch {
        throw new AskError('invalid', 'the reply is not valid: it is not JSON')
      }
      return parseAskResponse(data)
    },
  }
}
