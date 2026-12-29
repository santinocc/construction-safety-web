import type { Mood } from '../chat/mood'

// What the animal has or shows in each mood, drawn in front of it. Idle has nothing.
export function Props({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'thinking':
      return (
        <g className="prop prop-dots">
          <circle className="dot dot-1" cx="96" cy="31" r="3" />
          <circle className="dot dot-2" cx="104" cy="21" r="4" />
          <circle className="dot dot-3" cx="113" cy="9" r="5" />
        </g>
      )
    case 'happy':
      return (
        <g className="prop">
          {/* The position is on a wrapper: a CSS animation would replace a transform on the star. */}
          <g transform="translate(18 30)">
            <path
              className="sparkle sparkle-1"
              d="M0 -8 L2.2 -2.2 L8 0 L2.2 2.2 L0 8 L-2.2 2.2 L-8 0 L-2.2 -2.2 Z"
            />
          </g>
          <g transform="translate(102 24) scale(0.8)">
            <path
              className="sparkle sparkle-2"
              d="M0 -8 L2.2 -2.2 L8 0 L2.2 2.2 L0 8 L-2.2 2.2 L-8 0 L-2.2 -2.2 Z"
            />
          </g>
        </g>
      )
    case 'curious':
      return (
        <text className="prop prop-mark" x="98" y="32" textAnchor="middle">
          ?
        </text>
      )
    case 'clipboard':
      return (
        <g className="prop prop-board">
          <g transform="translate(85 62) rotate(7)">
            <rect className="paper" x="0" y="0" width="30" height="40" rx="3" />
            <rect className="clip" x="8" y="-3" width="14" height="7" rx="2" />
            <path className="check check-1" d="M5 14 l2.5 2.5 l4.5 -5" />
            <path className="rule" d="M15 14 H26" />
            <path className="check check-2" d="M5 24 l2.5 2.5 l4.5 -5" />
            <path className="rule" d="M15 24 H26" />
            <path className="check check-3" d="M5 34 l2.5 2.5 l4.5 -5" />
            <path className="rule" d="M15 34 H24" />
          </g>
          <circle className="hand" cx="87" cy="92" r="5.5" />
        </g>
      )
    case 'tired':
      return <path className="prop sweat" d="M93 38 Q100 49 93 54 Q86 49 93 38 Z" />
    default:
      return null
  }
}
