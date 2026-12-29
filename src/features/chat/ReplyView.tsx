import { useId } from 'react'
import { displayCitation, displayCitations } from '../../shared/citations'
import type { AskResponse } from '../../shared/api/types'
import type { Strings } from './strings'

interface Props {
  reply: AskResponse
  text: Strings
}

// One assistant reply: the label for its kind, the text, and what backs it up.
export function ReplyView({ reply, text }: Props) {
  const headingId = useId()
  const label = text.outcomeLabel[reply.outcome]
  const citations = displayCitations(reply.citations)
  // The server's rate-limit message is English; the chat says it in the chosen language.
  const body = bodyOf(reply, text)

  return (
    <div className="reply" data-outcome={reply.outcome}>
      {label !== null && <p className="reply-label">{label}</p>}
      <p className="reply-text">{body}</p>

      {reply.checklist.length > 0 && (
        <section aria-labelledby={headingId}>
          <h3 className="reply-heading" id={headingId}>
            {text.checklist}
          </h3>
          <ol className="checklist">
            {reply.checklist.map((entry, index) => (
              <li key={index}>
                {entry.text} <span className="chip">{displayCitation(entry.citation)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {citations.length > 0 && (
        <div className="sources">
          <span className="reply-heading">{text.sources}</span>
          <ul className="chips">
            {citations.map((citation) => (
              <li key={citation} className="chip">
                {citation}
              </li>
            ))}
          </ul>
        </div>
      )}

      {reply.problems.length > 0 && (
        <p className="warning" role="note">
          {text.unchecked}
        </p>
      )}
    </div>
  )
}

// The text to show above the details. The API's text for a checklist is its title followed by
// the same items that come in `checklist`, so only the title is kept (the list is shown once).
function bodyOf(reply: AskResponse, text: Strings): string {
  if (reply.outcome === 'rate_limited') return text.rateLimited(reply.retry_after_s)
  if (reply.outcome === 'checklist' && reply.checklist.length > 0) {
    return reply.text.split('\n')[0] ?? reply.text
  }
  return reply.text
}
