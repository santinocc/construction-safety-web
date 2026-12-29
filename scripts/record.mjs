// Makes src/features/chat/recordings.json: the answers the replay demo plays back.
//
//   node scripts/record.mjs --api http://127.0.0.1:8765 --traces ../construction-safety-rag/eval/runs
//
// No answer is written by hand. Each one is either
//   - "live":       what the running API (`csrag serve`) answered just now, stored as it came;
//   - "eval trace": what the agent really answered in an evaluation run of the RAG repo
//                   (used for the question the agent asks back and for the checklists, which are
//                   rare or slow to get live). A trace has no `history`, so it is rebuilt the way
//                   the API does it (src/construction_safety_rag/memory.py);
//   - "simulated":  the rate-limit replies, because a real one was never recorded. They are
//                   labelled in the question itself, so nobody mistakes them for a real one.
//
// It uses only what Node has built in, so it needs no packages.

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    api: { type: 'string', default: 'http://127.0.0.1:8000' },
    traces: { type: 'string' },
    out: { type: 'string', default: 'src/features/chat/recordings.json' },
  },
})
if (!values.traces) throw new Error('--traces <the eval/runs folder of construction-safety-rag>')

// Questions to ask the live API.
const LIVE = [
  { language: 'en', question: 'How high must the top rail of a guardrail be?' },
  { language: 'en', question: 'What is the best pizza topping?' },
  { language: 'es', question: '¿Qué altura debe tener el pasamanos superior de una baranda?' },
  { language: 'es', question: '¿Cuál es la mejor pizza?' },
  { language: 'ja', question: '高さ二メートル以上の作業床の端には何が必要ですか？' },
  // The Japanese search only has a slice of the rules and a strict gate: this natural wording
  // is refused. It is kept because it shows the limit honestly.
  { language: 'ja', question: '手すりの高さはどのくらい必要ですか？' },
]

// Cases of the evaluation runs to turn into recordings: [file, case, turn, `after`].
const TRACES = [
  ['20261219-133428-agent-test-rerank-openai-gpt-oss-120b.jsonl', 'load-ask', 1],
  ['20261219-133428-agent-test-rerank-openai-gpt-oss-120b.jsonl', 'load-ask', 2],
  ['20261219-132646-agent-dev-rerank-openai-gpt-oss-120b.jsonl', 'ladder-checklist', 1],
  ['20261219-132646-agent-dev-rerank-openai-gpt-oss-120b.jsonl', 'trench-checklist', 1],
]

const SIMULATED = [
  {
    language: 'en',
    question: 'Simulated: what does the chat show when the free model is busy?',
    text: 'rate limited (simulated)',
  },
  {
    language: 'es',
    question: 'Simulado: ¿qué muestra el chat cuando el modelo gratuito está ocupado?',
    text: 'límite de uso (simulado)',
  },
  {
    language: 'ja',
    question: 'シミュレーション：無料モデルが混み合っているとき、チャットはどう表示しますか？',
    text: 'レート制限（シミュレーション）',
  },
]

async function live({ language, question }) {
  const response = await fetch(`${values.api}/api/ask`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question, language, history: [] }),
  })
  if (!response.ok) throw new Error(`the API answered ${response.status} for: ${question}`)
  const body = await response.json()
  console.log(`live   ${language} ${body.outcome.padEnd(11)} ${question}`)
  return { language, question, source: 'live', response: body }
}

function trace(file, caseName, turn, previous) {
  const lines = readFileSync(join(values.traces, file), 'utf8').trim().split('\n')
  const row = lines
    .map((line) => JSON.parse(line))
    .find((r) => r.case === caseName && r.turn === turn)
  if (!row) throw new Error(`${caseName} turn ${turn} is not in ${file}`)
  const outcome = row.asked
    ? 'ask_user'
    : row.items.length > 0
      ? 'checklist'
      : row.answered
        ? 'answered'
        : 'not_covered'
  // What the API remembers after a reply: the question, then the answer with its sources.
  const reply =
    row.citations.length > 0 ? `${row.answer}\n(Sources: ${row.citations.join(', ')})` : row.answer
  const history = [
    ...previous,
    { role: 'user', content: row.text },
    { role: 'assistant', content: reply },
  ].slice(-8)
  console.log(`trace  en ${outcome.padEnd(11)} ${row.text}`)
  return {
    recording: {
      language: 'en',
      question: row.text,
      source: 'eval trace',
      response: {
        outcome,
        language: 'en',
        text: row.answer,
        citations: row.citations,
        problems: row.problems,
        checklist: row.items,
        retry_after_s: null,
        history,
      },
    },
    history,
  }
}

const recordings = []
for (const item of LIVE) recordings.push(await live(item))

let earlier = []
let asked
for (const [file, caseName, turn] of TRACES) {
  const { recording, history } = trace(file, caseName, turn, turn === 1 ? [] : earlier)
  if (turn === 1) asked = recording.question
  else recording.after = asked // the follow-up is only offered right after the question it answers
  earlier = history
  recordings.push(recording)
}

for (const { language, question, text } of SIMULATED) {
  recordings.push({
    language,
    question,
    source: 'simulated',
    response: {
      outcome: 'rate_limited',
      language,
      text,
      citations: [],
      problems: [],
      checklist: [],
      retry_after_s: 20,
      history: [],
    },
  })
}

writeFileSync(values.out, JSON.stringify(recordings, null, 2) + '\n')
console.log(`wrote ${recordings.length} recordings to ${values.out}`)
