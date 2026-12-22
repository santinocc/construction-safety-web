import { describe, expect, test, vi } from 'vitest'
import { reply } from '../../test/fixtures'
import { createLiveSource } from './live'
import { AskError, type AskRequest } from './types'

const request: AskRequest = { question: 'How high?', language: 'en', history: [] }

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status })
}

describe('createLiveSource', () => {
  test('posts the question as JSON to /api/ask and returns the checked reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(reply()))

    const result = await createLiveSource('', fetchMock).ask(request)

    expect(result).toEqual(reply())
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/ask')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'content-type': 'application/json' })
    expect(JSON.parse(init.body as string)).toEqual(request)
  })

  test('puts the base address in front when there is one', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(reply()))

    await createLiveSource('http://127.0.0.1:8000', fetchMock).ask(request)

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://127.0.0.1:8000/api/ask')
  })

  test('a server that cannot be reached is a network error', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(createLiveSource('', fetchMock).ask(request)).rejects.toMatchObject({
      kind: 'network',
    })
  })

  test('an error status is a server error that says which status', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ detail: 'x' }, 500))

    await expect(createLiveSource('', fetchMock).ask(request)).rejects.toMatchObject({
      kind: 'server',
      message: expect.stringContaining('500') as string,
    })
  })

  test('a reply that is not JSON is an invalid reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('<html>', { status: 200 }))

    await expect(createLiveSource('', fetchMock).ask(request)).rejects.toMatchObject({
      kind: 'invalid',
    })
  })

  test('a reply of the wrong shape is an invalid reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ outcome: 'answered' }))

    await expect(createLiveSource('', fetchMock).ask(request)).rejects.toBeInstanceOf(AskError)
  })

  test('a request that the page cancelled is not turned into a network error', async () => {
    const aborted = new DOMException('cancelled', 'AbortError')
    const fetchMock = vi.fn().mockRejectedValue(aborted)

    await expect(createLiveSource('', fetchMock).ask(request)).rejects.toBe(aborted)
  })
})
