import type { Mood } from '../chat/mood'

const LEFT = 47
const RIGHT = 73
const EYE_Y = 58

interface EyeProps {
  x: number
  radius?: number
  // Where the pupil looks, as a shift from the middle of the eye.
  look?: [number, number]
  pupil?: number
  // How much of the eye the upper lid covers (0 to 1).
  lid?: number
}

function Eye({ x, radius = 7, look = [0, 1], pupil = 3.6, lid = 0 }: EyeProps) {
  const [dx, dy] = look
  return (
    <g>
      <circle className="eye" cx={x} cy={EYE_Y} r={radius} />
      <circle className="pupil" cx={x + dx} cy={EYE_Y + dy} r={pupil} />
      <circle className="glint" cx={x + dx - 1.2} cy={EYE_Y + dy - 1.3} r="1.1" />
      {lid > 0 && (
        <>
          <rect
            className="lid"
            x={x - radius - 1}
            y={EYE_Y - radius - 1}
            width={radius * 2 + 2}
            height={radius * 2 * lid + 1}
          />
          <line
            className="lid-line"
            x1={x - radius}
            x2={x + radius}
            y1={EYE_Y - radius + radius * 2 * lid}
            y2={EYE_Y - radius + radius * 2 * lid}
          />
        </>
      )}
    </g>
  )
}

// The mouth sits on the muzzle, a little below the nose.
const MOUTH: Record<Mood, React.ReactNode> = {
  idle: <path className="mouth" d="M53 77 Q60 81 67 77" />,
  thinking: <ellipse className="mouth-fill" cx="60" cy="79" rx="3" ry="2.6" />,
  happy: <path className="mouth-open" d="M50 75 Q60 91 70 75 Z" />,
  shrugging: <path className="mouth" d="M51 79 Q55.5 75 60 79 T69 79" />,
  curious: <ellipse className="mouth-fill" cx="60" cy="79" rx="3.2" ry="4" />,
  clipboard: <path className="mouth" d="M53 77 Q60 82 67 77" />,
  // A yawn: it reads as tired where a frown only reads as grumpy.
  tired: <ellipse className="mouth-fill" cx="60" cy="80" rx="4.4" ry="5.2" />,
}

export function Face({ mood }: { mood: Mood }) {
  return (
    <g className="face">
      {mood === 'idle' && (
        <>
          <Eye x={LEFT} />
          <Eye x={RIGHT} />
        </>
      )}
      {mood === 'thinking' && (
        <>
          <Eye x={LEFT} look={[2.5, -2.5]} />
          <Eye x={RIGHT} look={[2.5, -2.5]} />
        </>
      )}
      {mood === 'happy' && (
        <>
          <Eye x={LEFT} pupil={4.4} look={[0, 0]} />
          <Eye x={RIGHT} pupil={4.4} look={[0, 0]} />
          <circle className="cheek" cx="37" cy="71" r="5" />
          <circle className="cheek" cx="83" cy="71" r="5" />
        </>
      )}
      {mood === 'shrugging' && (
        <>
          <Eye x={LEFT} look={[0, 0]} />
          <Eye x={RIGHT} look={[0, 0]} />
        </>
      )}
      {mood === 'curious' && (
        <>
          <Eye x={LEFT} radius={8} look={[2.5, -2]} pupil={4} />
          <Eye x={RIGHT} radius={6.5} look={[2, -2]} pupil={3.3} />
          <path className="brow" d="M38 44 Q46 38 54 43" />
        </>
      )}
      {mood === 'clipboard' && (
        <>
          <Eye x={LEFT} look={[2.5, 2]} />
          <Eye x={RIGHT} look={[2.5, 2]} />
        </>
      )}
      {mood === 'tired' && (
        <>
          <Eye x={LEFT} look={[0, 2.5]} lid={0.55} />
          <Eye x={RIGHT} look={[0, 2.5]} lid={0.55} />
        </>
      )}
      {MOUTH[mood]}
    </g>
  )
}
