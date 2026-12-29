import {
  AskError,
  type AnswerSource,
  type AskRequest,
  type AskResponse,
  type Language,
} from './types'

// One recorded exchange: a question that was really asked, and the reply the assistant really
// gave. `after` is set on a follow-up (the question the user answered, such as "I mean a
// suspension scaffold" after the assistant asked which scaffold): the follow-up is only offered
// right after that question.
export interface Recording {
  language: Language
  question: string
  response: AskResponse
  after?: string
  // Where the reply comes from (see scripts/record.mjs). A simulated one is also said so in
  // its question, so that nobody takes it for a real answer.
  source?: RecordingSource
}

export const RECORDING_SOURCES = ['live', 'eval trace', 'simulated'] as const
export type RecordingSource = (typeof RECORDING_SOURCES)[number]

// "How high?" and " how   high? " are the same question.
export function normalize(question: string): string {
  return question.trim().replace(/\s+/g, ' ').toLowerCase()
}

// The questions to offer: the ones that start a conversation, or, right after `previous`, the
// follow-ups to it.
export function suggestedQuestions(
  recordings: readonly Recording[],
  language: Language,
  previous?: string,
): string[] {
  const wanted = previous === undefined ? undefined : normalize(previous)
  return recordings
    .filter((recording) => recording.language === language)
    .filter((recording) =>
      wanted === undefined
        ? recording.after === undefined
        : recording.after !== undefined && normalize(recording.after) === wanted,
    )
    .map((recording) => recording.question)
}

// Plays back recorded answers, after a short pause so that the "thinking" state can be seen.
export function createReplaySource(recordings: readonly Recording[], delayMs = 900): AnswerSource {
  return {
    async ask(request: AskRequest, signal?: AbortSignal): Promise<AskResponse> {
      const wanted = normalize(request.question)
      const found = recordings.find(
        (recording) =>
          recording.language === request.language && normalize(recording.question) === wanted,
      )
      await pause(delayMs, signal)
      if (!found) {
        throw new AskError(
          'not_recorded',
          'this question is not one of the recorded ones: run the app with `npm run dev` to ask anything',
        )
      }
      return found.response
    },
  }
}

function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('cancelled', 'AbortError'))
      return
    }
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('cancelled', 'AbortError'))
      },
      { once: true },
    )
  })
}
