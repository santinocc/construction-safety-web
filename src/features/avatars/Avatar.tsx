import type { Language } from '../../shared/api/types'
import type { Mood } from '../chat/mood'
import { Face } from './Face'
import { Props } from './Props'
import { Hat, SpeciesBack, SpeciesFront, SpeciesHead, SpeciesTorso } from './species'
import type { Species } from './species'
import './avatar.css'

// The animal follows the language: the beaver reads the US rules in English, the armadillo reads
// the same US rules in Spanish, and the tanuki reads Japan's rules.
export function speciesOf(language: Language): Species {
  return { en: 'beaver', es: 'armadillo', ja: 'tanuki' }[language] as Species
}

// Where the arms are in each mood: a path for the left arm and one for the right.
const DOWN = { left: 'M40 102 Q30 108 30 116', right: 'M80 102 Q90 108 90 116' }
const ARMS: Record<Mood, { left: string; right: string }> = {
  idle: DOWN,
  thinking: DOWN,
  happy: { left: 'M40 102 Q22 96 24 74', right: 'M80 102 Q98 96 96 74' },
  shrugging: { left: 'M40 102 Q20 102 24 88', right: 'M80 102 Q100 102 96 88' },
  curious: DOWN,
  clipboard: { left: DOWN.left, right: 'M80 102 Q92 104 87 92' },
  tired: DOWN,
}

interface AvatarProps {
  species: Species
  mood: Mood
  size?: number
}

// A drawing of the assistant. It is decoration: the mood is also written as text next to it, so
// a screen reader skips the picture.
export function Avatar({ species, mood, size = 96 }: AvatarProps) {
  const arms = ARMS[mood]
  return (
    <svg
      className="avatar"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      data-species={species}
      data-mood={mood}
      aria-hidden="true"
      focusable="false"
    >
      <g className="figure">
        <SpeciesBack species={species} />
        <SpeciesTorso species={species} />
        <path className="arm arm-left" d={arms.left} />
        <path className="arm arm-right" d={arms.right} />
        <g className="head">
          <SpeciesHead species={species} />
          <Face mood={mood} />
          <Hat species={species} />
          <SpeciesFront species={species} />
        </g>
      </g>
      <Props mood={mood} />
    </svg>
  )
}
