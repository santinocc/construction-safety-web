import { useEffect, useRef } from 'react'
import { ReplyView } from './ReplyView'
import type { ChatMessage } from './state'
import type { Strings } from './strings'

interface Props {
  messages: readonly ChatMessage[]
  waiting: boolean
  text: Strings
}

export function MessageList({ messages, waiting, text }: Props) {
  const area = useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  useEffect(() => {
    const element = area.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages, waiting])

  return (
    <div className="messages" ref={area}>
      {messages.length === 0 && <p className="empty">{text.empty}</p>}
      {/* role="log": a screen reader announces each message added to it. */}
      <div role="log" aria-label={text.conversationLabel}>
        <ol className="message-list">
          {messages.map((message) => (
            <li key={message.id} className={`message message-${message.role}`}>
              {message.role === 'user' && (
                <>
                  <span className="who">{text.you}</span>
                  <p className="bubble">{message.text}</p>
                </>
              )}
              {message.role === 'assistant' && (
                <>
                  <span className="who">{text.assistant}</span>
                  <div className="bubble">
                    <ReplyView reply={message.reply} text={text} />
                  </div>
                </>
              )}
              {message.role === 'notice' && <p className="notice">{text.notice[message.kind]}</p>}
            </li>
          ))}
        </ol>
      </div>
      {/* Always in the page, so that a screen reader notices when its text appears. */}
      <p className="thinking" role="status">
        {waiting ? text.thinking : ''}
      </p>
    </div>
  )
}
