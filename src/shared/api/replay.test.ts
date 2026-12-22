import { describe, expect, test } from 'vitest'
import { reply } from '../../test/fixtures'
import { createReplaySource, normalize, suggestedQuestions, type Recording } from './replay'
import type { AskRequest } from './types'

const asked = reply({
  outcome: 'ask_user',
  text: 'On a scaffold or a ladder?',
})
const followed = reply({ text: 'On a scaffold, 10 feet.' })

const recordings: Recording[] = [
  { language: 'en', question: 'How high must the top rail be?', response: reply() },
  { language: 'en', question: 'At what height is fall protection needed?', response: asked },
  {
    language: 'en',
    question: 'On a scaffold',
    response: followed,
    after: 'At what height is fall protection needed?',
  },
  {
    language: 'ja',
    question: '足場の作業床の幅は？',
    response: reply({ language: 'ja', text: '40センチメートル以上です。' }),
  },
]

function request(question: string, language: AskRequest['language'] = 'en'): AskRequest {
  return { question, language, history: [] }
}

describe('normalize', () => {
  test('ignores case, outer spaces and repeated spaces', () => {
    expect(normalize('  How   HIGH?  ')).toBe('how high?')
  })
})

describe('createReplaySource', () => {
  test('plays back the recorded reply for a recorded question', async () => {
    const source = createReplaySource(recordings, 0)

    expect(await source.ask(request('How high must the top rail be?'))).toEqual(reply())
  })

  test('matches the question however it is typed', async () => {
    const source = createReplaySource(recordings, 0)

    expect(await source.ask(request('  how high must   the TOP rail be? '))).toEqual(reply())
  })

  test('uses the language to find the recording', async () => {
    const source = createReplaySource(recordings, 0)

    const result = await source.ask(request('足場の作業床の幅は？', 'ja'))

    expect(result.language).toBe('ja')
    await expect(source.ask(request('足場の作業床の幅は？', 'en'))).rejects.toMatchObject({
      kind: 'not_recorded',
    })
  })

  test('a question that was never recorded says so and does not invent an answer', async () => {
    const source = createReplaySource(recordings, 0)

    await expect(source.ask(request('What is a good pizza recipe?'))).rejects.toMatchObject({
      kind: 'not_recorded',
      message: expect.stringContaining('npm run dev') as string,
    })
  })

  test('waits before answering, so that the thinking state can be seen', async () => {
    const source = createReplaySource(recordings, 40)
    const started = performance.now()

    await source.ask(request('How high must the top rail be?'))

    expect(performance.now() - started).toBeGreaterThanOrEqual(35)
  })

  test('a cancelled request stops waiting', async () => {
    const source = createReplaySource(recordings, 10_000)
    const controller = new AbortController()

    const pending = source.ask(request('How high must the top rail be?'), controller.signal)
    controller.abort()

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })

  test('a request that was cancelled before it started never answers', async () => {
    const source = createReplaySource(recordings, 0)
    const controller = new AbortController()
    controller.abort()

    await expect(
      source.ask(request('How high must the top rail be?'), controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('suggestedQuestions', () => {
  test('offers the questions that start a conversation, in the language of the chat', () => {
    expect(suggestedQuestions(recordings, 'en')).toEqual([
      'How high must the top rail be?',
      'At what height is fall protection needed?',
    ])
    expect(suggestedQuestions(recordings, 'ja')).toEqual(['足場の作業床の幅は？'])
    expect(suggestedQuestions(recordings, 'es')).toEqual([])
  })

  test('right after a question it offers the follow-ups to it, and only those', () => {
    expect(
      suggestedQuestions(recordings, 'en', 'At what height is fall protection needed?'),
    ).toEqual(['On a scaffold'])
    expect(
      suggestedQuestions(recordings, 'en', ' AT WHAT height is fall protection needed? '),
    ).toEqual(['On a scaffold'])
    expect(suggestedQuestions(recordings, 'en', 'How high must the top rail be?')).toEqual([])
  })
})
