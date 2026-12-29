export const SPECIES = ['beaver', 'armadillo', 'tanuki'] as const
export type Species = (typeof SPECIES)[number]

interface P {
  species: Species
}

// Each animal is drawn once. What changes with the mood (eyes, mouth, arms, props) is drawn
// separately, so three bodies and seven moods give 21 pictures without 21 drawings.
// Colours come from the CSS classes fur, belly and dark, set per species in avatar.css.

// Behind the body: the tail.
export function SpeciesBack({ species }: P) {
  switch (species) {
    case 'beaver':
      return (
        <g transform="translate(98 106) rotate(-25)">
          <ellipse className="dark" rx="18" ry="8" />
          <path className="line" d="M-8 -4 L-2 4 M0 -5 L6 4 M8 -4 L12 2" />
        </g>
      )
    case 'armadillo':
      return <path className="tail" d="M90 112 Q114 112 112 92" />
    case 'tanuki':
      return (
        <g transform="translate(100 98) rotate(28)">
          <ellipse className="fur" rx="12" ry="21" />
          <path className="stripe" d="M-9 -9 Q0 -5 9 -9 M-10 1 Q0 5 10 1 M-8 11 Q0 15 8 11" />
          <ellipse className="belly" cy="17" rx="7" ry="5" />
        </g>
      )
  }
}

export function SpeciesTorso({ species }: P) {
  return (
    <>
      <ellipse className="fur" cx="60" cy="114" rx="34" ry="28" />
      <ellipse className="belly" cx="60" cy="118" rx="21" ry="20" />
      {species === 'armadillo' && (
        <path
          className="band"
          d="M30 100 Q60 110 90 100 M28 108 Q60 119 92 108 M30 116 Q60 126 90 116"
        />
      )}
    </>
  )
}

// The head, before the face is drawn on it: ears, head, markings and the muzzle.
export function SpeciesHead({ species }: P) {
  switch (species) {
    case 'beaver':
      return (
        <>
          <circle className="fur" cx="35" cy="38" r="9" />
          <circle className="dark" cx="35" cy="39" r="4.5" />
          <circle className="fur" cx="85" cy="38" r="9" />
          <circle className="dark" cx="85" cy="39" r="4.5" />
          <ellipse className="fur" cx="60" cy="62" rx="32" ry="28" />
          <ellipse className="belly" cx="60" cy="77" rx="16" ry="11" />
          <ellipse className="nose" cx="60" cy="69" rx="5" ry="3.5" />
        </>
      )
    case 'armadillo':
      return (
        <>
          <ellipse className="fur" cx="35" cy="37" rx="6" ry="13" transform="rotate(-18 35 37)" />
          <ellipse
            className="ear-inner"
            cx="35"
            cy="38"
            rx="3"
            ry="8"
            transform="rotate(-18 35 38)"
          />
          <ellipse className="fur" cx="85" cy="37" rx="6" ry="13" transform="rotate(18 85 37)" />
          <ellipse
            className="ear-inner"
            cx="85"
            cy="38"
            rx="3"
            ry="8"
            transform="rotate(18 85 38)"
          />
          <ellipse className="fur" cx="60" cy="62" rx="32" ry="28" />
          <ellipse className="belly" cx="60" cy="77" rx="15" ry="10" />
          <ellipse className="nose" cx="60" cy="70" rx="4" ry="3" />
          {/* The shell like a helmet on the top of the head, with its bands. */}
          <path className="dark" d="M29 54 Q30 27 60 27 Q90 27 91 54 Q60 42 29 54 Z" />
          <path className="band-light" d="M33 44 Q60 34 87 44 M37 36 Q60 29 83 36" />
        </>
      )
    case 'tanuki':
      return (
        <>
          <circle className="dark" cx="36" cy="38" r="9" />
          <circle className="fur" cx="36" cy="39" r="4.5" />
          <circle className="dark" cx="84" cy="38" r="9" />
          <circle className="fur" cx="84" cy="39" r="4.5" />
          <ellipse className="fur" cx="60" cy="62" rx="32" ry="28" />
          <ellipse
            className="dark"
            cx="46"
            cy="59"
            rx="12"
            ry="8.5"
            transform="rotate(-22 46 59)"
          />
          <ellipse className="dark" cx="74" cy="59" rx="12" ry="8.5" transform="rotate(22 74 59)" />
          <ellipse className="belly" cx="60" cy="77" rx="15" ry="10" />
          <ellipse className="nose" cx="60" cy="70" rx="4.5" ry="3.2" />
        </>
      )
  }
}

// Drawn on top of the face.
export function SpeciesFront({ species }: P) {
  if (species !== 'beaver') return null
  return (
    <>
      <rect className="tooth" x="55" y="77" width="4.6" height="7" rx="1.2" />
      <rect className="tooth" x="60.4" y="77" width="4.6" height="7" rx="1.2" />
    </>
  )
}

// A hard hat, drawn on top of the head and the face so it tilts and moves with the head. The
// brim sits just above the eyes. The tanuki keeps its magic leaf, now resting on the hat.
export function Hat({ species }: P) {
  return (
    <g className="hat-group">
      {species === 'tanuki' && (
        <g transform="translate(62 12) rotate(-12) scale(0.75) translate(-61 -29)">
          <path className="leaf" d="M47 33 Q60 17 75 30 Q62 41 47 33 Z" />
          <path className="leaf-vein" d="M52 32 Q62 27 71 30" />
        </g>
      )}
      <path className="hat" d="M37 45 Q37 15 60 15 Q83 15 83 45 Z" />
      <path className="hat-ridge" d="M60 15 L60 45 M49 18 Q47 30 46 45 M71 18 Q73 30 74 45" />
      <path className="hat-shine" d="M43 33 Q44 24 51 20" />
      <path className="hat" d="M29 44 Q60 39 91 44 Q92 50 88 50 Q60 46 32 50 Q28 50 29 44 Z" />
    </g>
  )
}
