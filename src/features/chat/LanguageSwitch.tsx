import { LANGUAGES, type Language } from '../../shared/api/types'
import { LANGUAGE_NAMES } from './strings'

interface Props {
  label: string
  language: Language
  onChange: (language: Language) => void
}

export function LanguageSwitch({ label, language, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="language-switch">
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === language}
          onClick={() => {
            onChange(code)
          }}
        >
          {LANGUAGE_NAMES[code]}
        </button>
      ))}
    </div>
  )
}
