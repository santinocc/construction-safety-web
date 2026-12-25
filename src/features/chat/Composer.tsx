import { useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Strings } from './strings'

// The API refuses questions longer than this (MAX_QUESTION_CHARS in the RAG repo).
export const MAX_QUESTION_CHARS = 500

interface Props {
  text: Strings
  waiting: boolean
  onSend: (question: string) => void
}

export function Composer({ text, waiting, onSend }: Props) {
  const [value, setValue] = useState('')
  const canSend = !waiting && value.trim() !== ''

  function submit() {
    if (!canSend) return
    onSend(value)
    setValue('')
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    submit()
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends and Shift+Enter adds a line. While a Japanese word is being typed (IME),
    // Enter confirms the word instead, and it must not send the question.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form className="composer" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor="question">
        {text.questionLabel}
      </label>
      <textarea
        id="question"
        rows={2}
        maxLength={MAX_QUESTION_CHARS}
        placeholder={text.placeholder}
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
        }}
        onKeyDown={onKeyDown}
      />
      <button type="submit" disabled={!canSend}>
        {text.send}
      </button>
    </form>
  )
}
