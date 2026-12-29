import { useEffect } from 'react'
import type { Recording } from '../../shared/api/replay'
import type { AnswerSource } from '../../shared/api/types'
import { Avatar, speciesOf } from '../avatars/Avatar'
import { Composer } from './Composer'
import { LanguageSwitch } from './LanguageSwitch'
import { MessageList } from './MessageList'
import { moodOf } from './state'
import { STRINGS } from './strings'
import { suggestionsFor } from './suggestions'
import { useChat } from './useChat'
import './chat.css'

interface Props {
  source: AnswerSource
  // Set only in the replay demo: the recorded answers, which also give the suggested questions.
  recordings?: readonly Recording[]
}

export function ChatScreen({ source, recordings }: Props) {
  const { state, send, changeLanguage } = useChat(source)
  const text = STRINGS[state.language]
  const mood = moodOf(state)
  const suggestions = recordings && !state.waiting ? suggestionsFor(state, recordings) : []

  // The page's language tells a screen reader how to pronounce the text.
  useEffect(() => {
    document.documentElement.lang = state.language
  }, [state.language])

  return (
    <div className="chat">
      <header className="chat-header">
        <div className="chat-top">
          <Avatar species={speciesOf(state.language)} mood={mood} />
          <div>
            <h1>{text.title}</h1>
            <p className="mood">
              {text.moodLabel}: {text.mood[mood]}
            </p>
          </div>
        </div>
        <LanguageSwitch
          label={text.languageLabel}
          language={state.language}
          onChange={changeLanguage}
        />
        <p className="rules-note">{text.rulesNote}</p>
        {recordings && <p className="banner">{text.replayBanner}</p>}
      </header>

      <MessageList messages={state.messages} waiting={state.waiting} text={text}>
        {suggestions.length > 0 && (
          <div className="suggestions">
            <p>{text.suggestions}</p>
            <ul>
              {suggestions.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => {
                      send(question)
                    }}
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </MessageList>

      <Composer text={text} waiting={state.waiting} onSend={send} />
    </div>
  )
}
