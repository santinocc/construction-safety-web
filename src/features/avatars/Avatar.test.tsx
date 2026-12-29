import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { LANGUAGES } from '../../shared/api/types'
import { MOODS } from '../chat/mood'
import { Avatar, speciesOf } from './Avatar'
import { AvatarGallery } from './AvatarGallery'
import { SPECIES } from './species'

test('each language has its own animal', () => {
  expect(LANGUAGES.map(speciesOf)).toEqual(['beaver', 'armadillo', 'tanuki'])
})

test.each(SPECIES.flatMap((species) => MOODS.map((mood) => [species, mood] as const)))(
  'draws the %s in the %s mood',
  (species, mood) => {
    const { container } = render(<Avatar species={species} mood={mood} />)

    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('data-species', species)
    expect(svg).toHaveAttribute('data-mood', mood)
    // A face and a body were drawn.
    expect(svg?.querySelectorAll('.face .eye')).toHaveLength(2)
    expect(svg?.querySelector('ellipse.fur')).not.toBeNull()
    // Every animal wears a hard hat, drawn inside the head so it moves with it.
    expect(svg?.querySelector('.head .hat-group .hat')).not.toBeNull()
  },
)

test('is a decoration: a screen reader skips it', () => {
  const { container } = render(<Avatar species="beaver" mood="happy" />)

  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
})

test('the moods that carry an object draw it', () => {
  const draws = (mood: (typeof MOODS)[number], selector: string) =>
    render(<Avatar species="tanuki" mood={mood} />).container.querySelector(selector) !== null

  expect(draws('clipboard', '.paper')).toBe(true)
  expect(draws('thinking', '.dot')).toBe(true)
  expect(draws('tired', '.sweat')).toBe(true)
  expect(draws('happy', '.sparkle')).toBe(true)
  expect(draws('curious', '.prop-mark')).toBe(true)
  expect(draws('idle', '.prop')).toBe(false)
})

test('the gallery shows every animal in every mood', () => {
  const { container } = render(<AvatarGallery />)

  expect(container.querySelectorAll('svg.avatar')).toHaveLength(SPECIES.length * MOODS.length)
})

test('nothing moves outside the block for people who accept motion', () => {
  const css = readFileSync(join(import.meta.dirname, 'avatar.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  ) // comments may use the word
  const marker = '@media (prefers-reduced-motion: no-preference)'

  expect(css).toContain(marker)
  // Everything before the block is a still picture.
  const still = css.slice(0, css.indexOf(marker))
  expect(still).not.toMatch(/animation|@keyframes/)
})

test('animated parts carry no transform of their own, which a CSS animation would replace', () => {
  const { container } = render(<Avatar species="beaver" mood="happy" />)

  const sparkles = container.querySelectorAll('.sparkle')
  expect(sparkles).toHaveLength(2)
  for (const sparkle of sparkles) {
    expect(sparkle).not.toHaveAttribute('transform')
    expect(sparkle.parentElement).toHaveAttribute('transform')
  }
})
