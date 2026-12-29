import { expect, test } from 'vitest'
import { suggestedQuestions } from '../../shared/api/replay'
import { LANGUAGES } from '../../shared/api/types'
import { moodOfReply, MOODS } from './mood'
import { RECORDINGS } from './recordings'

// These tests guard the file of recorded answers, which scripts/record.mjs writes.

test('every language has questions to start with', () => {
  for (const language of LANGUAGES) {
    expect(suggestedQuestions(RECORDINGS, language).length).toBeGreaterThan(0)
  }
})

test('a question is recorded once per language', () => {
  const keys = RECORDINGS.map((r) => `${r.language}|${r.question.trim().toLowerCase()}`)
  expect(new Set(keys).size).toBe(keys.length)
})

test('a follow-up comes right after a question the assistant asked', () => {
  const followUps = RECORDINGS.filter((r) => r.after !== undefined)
  expect(followUps.length).toBeGreaterThan(0)
  for (const followUp of followUps) {
    const asked = RECORDINGS.find(
      (r) => r.language === followUp.language && r.question === followUp.after,
    )
    expect(asked?.response.outcome).toBe('ask_user')
  }
})

test('the rate-limit replies are simulated, and say so in the question', () => {
  const limited = RECORDINGS.filter((r) => r.response.outcome === 'rate_limited')
  expect(limited.map((r) => r.language).sort()).toEqual([...LANGUAGES].sort())
  for (const recording of limited) {
    expect(recording.source).toBe('simulated')
    expect(recording.question).toMatch(/^(Simulated|Simulado|シミュレーション)/)
  }
  // Nothing else is simulated.
  expect(RECORDINGS.filter((r) => r.source === 'simulated')).toHaveLength(limited.length)
})

test('every answer has a source that says where it comes from', () => {
  for (const recording of RECORDINGS) expect(recording.source).toBeDefined()
})

test('the English demo shows all seven moods', () => {
  const moods = new Set(
    RECORDINGS.filter((r) => r.language === 'en').map((r) => moodOfReply(r.response)),
  )
  // idle and thinking are shown at the start and while waiting, not by a reply.
  expect(moods).toEqual(new Set(MOODS.filter((mood) => mood !== 'idle' && mood !== 'thinking')))
})

test('an answered reply has its sources and the checklists have items', () => {
  for (const { response } of RECORDINGS) {
    if (response.outcome === 'answered') expect(response.citations.length).toBeGreaterThan(0)
    if (response.outcome === 'checklist') expect(response.checklist.length).toBeGreaterThan(0)
  }
})
