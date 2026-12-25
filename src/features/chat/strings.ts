import type { AskErrorKind, Language, Outcome } from '../../shared/api/types'
import type { Mood } from './mood'

// Every word the chat shows, in the three languages. `Record<Language, Strings>` makes the build
// fail if a language is missing a key (or has an extra one), like the UI strings of the site.
// The Spanish and Japanese were written by Claude and no native speaker has reviewed them.
export interface Strings {
  title: string
  rulesNote: string
  languageLabel: string
  conversationLabel: string
  questionLabel: string
  placeholder: string
  send: string
  thinking: string
  empty: string
  you: string
  assistant: string
  sources: string
  unchecked: string
  checklist: string
  // A short label above a reply that is not a plain answer. Null: no label needed.
  outcomeLabel: Record<Outcome, string | null>
  rateLimited: (seconds: number | null) => string
  notice: Record<AskErrorKind, string>
  replayBanner: string
  suggestions: string
  moodLabel: string
  mood: Record<Mood, string>
}

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  ja: '日本語',
}

const en: Strings = {
  title: 'Construction Safety Assistant',
  rulesNote:
    'Answers come from the US rules (OSHA, 29 CFR 1926). Not legal advice: read the rule itself.',
  languageLabel: 'Language',
  conversationLabel: 'Conversation',
  questionLabel: 'Your question',
  placeholder: 'For example: how high must a guardrail be?',
  send: 'Send',
  thinking: 'The assistant is thinking…',
  empty: 'Ask a question about construction safety rules.',
  you: 'You',
  assistant: 'Assistant',
  sources: 'Sources',
  unchecked:
    'Some sources could not be checked. Do not rely on this answer without reading the rule.',
  checklist: 'Checklist',
  outcomeLabel: {
    answered: null,
    not_covered: 'Not covered by these rules',
    ask_user: 'The assistant asks',
    checklist: null,
    rate_limited: 'Too many requests',
    error: 'Something went wrong',
  },
  rateLimited: (seconds) =>
    seconds === null
      ? 'Too many requests for the free model. Try again in a moment.'
      : `Too many requests for the free model. Try again in ${seconds} seconds.`,
  notice: {
    network: 'The assistant could not be reached. Is the API running (`csrag serve`)?',
    server: 'The assistant had a problem. Try again.',
    invalid: 'The assistant sent a reply that this app could not read.',
    not_recorded:
      'This is a replay demo, so only the suggested questions have an answer. Run the app on your computer to ask anything.',
  },
  replayBanner:
    'Replay demo: these are real answers recorded earlier, not live ones. Only the suggested questions work.',
  suggestions: 'Try one of these:',
  moodLabel: 'Mood',
  mood: {
    idle: 'waiting',
    thinking: 'thinking',
    happy: 'happy',
    shrugging: 'not sure',
    curious: 'curious',
    clipboard: 'has a checklist',
    tired: 'tired',
  },
}

const es: Strings = {
  title: 'Asistente de seguridad en la construcción',
  rulesNote:
    'Las respuestas vienen de las normas de EE. UU. (OSHA, 29 CFR 1926). No es asesoría legal: lee la norma.',
  languageLabel: 'Idioma',
  conversationLabel: 'Conversación',
  questionLabel: 'Tu pregunta',
  placeholder: 'Por ejemplo: ¿qué altura debe tener una baranda?',
  send: 'Enviar',
  thinking: 'El asistente está pensando…',
  empty: 'Haz una pregunta sobre las normas de seguridad en la construcción.',
  you: 'Tú',
  assistant: 'Asistente',
  sources: 'Fuentes',
  unchecked:
    'No se pudieron comprobar algunas fuentes. No confíes en esta respuesta sin leer la norma.',
  checklist: 'Lista de verificación',
  outcomeLabel: {
    answered: null,
    not_covered: 'No cubierto por estas normas',
    ask_user: 'El asistente pregunta',
    checklist: null,
    rate_limited: 'Demasiadas solicitudes',
    error: 'Algo salió mal',
  },
  rateLimited: (seconds) =>
    seconds === null
      ? 'Demasiadas solicitudes al modelo gratuito. Inténtalo de nuevo en un momento.'
      : `Demasiadas solicitudes al modelo gratuito. Inténtalo de nuevo en ${seconds} segundos.`,
  notice: {
    network: 'No se pudo contactar al asistente. ¿Está en marcha la API (`csrag serve`)?',
    server: 'El asistente tuvo un problema. Inténtalo de nuevo.',
    invalid: 'El asistente envió una respuesta que esta aplicación no pudo leer.',
    not_recorded:
      'Esto es una demostración con respuestas grabadas: solo las preguntas sugeridas tienen respuesta. Ejecuta la aplicación en tu computadora para preguntar lo que quieras.',
  },
  replayBanner:
    'Demostración grabada: son respuestas reales guardadas antes, no en vivo. Solo funcionan las preguntas sugeridas.',
  suggestions: 'Prueba una de estas:',
  moodLabel: 'Ánimo',
  mood: {
    idle: 'esperando',
    thinking: 'pensando',
    happy: 'contento',
    shrugging: 'no está seguro',
    curious: 'curioso',
    clipboard: 'tiene una lista',
    tired: 'cansado',
  },
}

const ja: Strings = {
  title: '建設安全アシスタント',
  rulesNote:
    '回答は日本の労働安全衛生規則（一部の条文）に基づきます。法的助言ではありません。条文そのものを確認してください。',
  languageLabel: '言語',
  conversationLabel: '会話',
  questionLabel: '質問',
  placeholder: '例：高さ二メートル以上の作業床の端には何が必要ですか？',
  send: '送信',
  thinking: 'アシスタントが考えています…',
  empty: '建設現場の安全に関する規則について質問してください。',
  you: 'あなた',
  assistant: 'アシスタント',
  sources: '出典',
  unchecked: '確認できなかった出典があります。条文を読まずにこの回答を信用しないでください。',
  checklist: 'チェックリスト',
  outcomeLabel: {
    answered: null,
    not_covered: 'この規則の対象外です',
    ask_user: 'アシスタントからの質問',
    checklist: null,
    rate_limited: 'リクエストが多すぎます',
    error: '問題が発生しました',
  },
  rateLimited: (seconds) =>
    seconds === null
      ? '無料モデルへのリクエストが多すぎます。しばらくしてからもう一度お試しください。'
      : `無料モデルへのリクエストが多すぎます。${seconds}秒後にもう一度お試しください。`,
  notice: {
    network: 'アシスタントに接続できません。API（`csrag serve`）は起動していますか？',
    server: 'アシスタントで問題が発生しました。もう一度お試しください。',
    invalid: 'アシスタントの返信をこのアプリで読み取れませんでした。',
    not_recorded:
      'これは録画された回答のデモなので、提案された質問だけに回答があります。自由に質問するには、お使いのパソコンでアプリを実行してください。',
  },
  replayBanner:
    'リプレイデモ：以前に記録した実際の回答で、ライブの回答ではありません。提案された質問だけが使えます。',
  suggestions: '次の質問を試してください：',
  moodLabel: '気分',
  mood: {
    idle: '待機中',
    thinking: '考え中',
    happy: 'うれしい',
    shrugging: '分かりません',
    curious: '質問があります',
    clipboard: 'チェックリストあり',
    tired: '疲れました',
  },
}

export const STRINGS: Record<Language, Strings> = { en, es, ja }
