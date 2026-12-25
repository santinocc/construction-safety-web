import { useCallback, useEffect, useReducer, useRef } from 'react'
import { AskError, type AnswerSource, type Language } from '../../shared/api/types'
import { chatReducer, initialState, requestFor } from './state'

// Connects the reducer (the rules) to React and to an answer source (the network).
export function useChat(source: AnswerSource, language: Language = 'en') {
  const [state, dispatch] = useReducer(chatReducer, language, initialState)
  // The request in flight, so that it can be cancelled.
  const inFlight = useRef<AbortController | null>(null)

  // Leaving the page cancels the request: nobody is left to read the reply.
  useEffect(() => () => inFlight.current?.abort(), [])

  const send = useCallback(
    (question: string) => {
      if (state.waiting || question.trim() === '') return
      const request = requestFor(state, question)
      const controller = new AbortController()
      inFlight.current = controller
      dispatch({ type: 'question_sent', question })
      void source.ask(request, controller.signal).then(
        (reply) => {
          if (!controller.signal.aborted) dispatch({ type: 'reply_received', reply })
        },
        (error: unknown) => {
          // A cancelled request is not a failure to show.
          if (controller.signal.aborted) return
          const kind = error instanceof AskError ? error.kind : 'network'
          dispatch({ type: 'failed', kind, detail: error instanceof Error ? error.message : '' })
        },
      )
    },
    [source, state],
  )

  const changeLanguage = useCallback(
    (next: Language) => {
      // Only a real change cancels: choosing the same language again must not leave the chat
      // waiting for a reply that was just cancelled.
      if (next === state.language) return
      inFlight.current?.abort()
      dispatch({ type: 'language_changed', language: next })
    },
    [state.language],
  )

  return { state, send, changeLanguage }
}
