// Checks that each real case can be verified, and that its squares show the number that its headline says.
import { expect, test } from 'vitest'
import { QUESTIONS } from './questions'

test('asks four questions, each with its own shape', () => {
  expect(new Set(QUESTIONS.map(({ shape }) => shape)).size).toBe(4)
  expect(QUESTIONS.map(({ ask }) => ask)).toEqual([
    'Is anything missing?',
    'Does it match the source?',
    'Has it changed?',
    'Does it still exist?',
  ])
})

test('gives a public source for every real case', () => {
  for (const { field, happened } of QUESTIONS) {
    for (const { source, url } of [field, happened]) {
      expect(source).not.toBe('')
      expect(url).toMatch(/^https:\/\//)
    }
  }
})

test('says when each case of the opening happened, and starts with recent ones', () => {
  const said = QUESTIONS.map(({ field }) => `${field.headline} ${field.text}`)
  for (const words of said) expect(words).toMatch(/\b20\d\d\b/)
  // The last one looks back ten years on purpose: pages disappear little by little.
  for (const words of said.slice(0, 3)) expect(words).toMatch(/\b202[5-9]\b/)
})

test('draws as many squares as each source says', () => {
  const drawn = Object.fromEntries(QUESTIONS.map(({ fault, field }) => [fault, [field.affected, field.squares]]))
  expect(drawn).toEqual({
    // 127,450 requests, and one square for about 4,000.
    'lose-pages': [Math.round(127_450 / 4_000), 32],
    'swapped-dates': [31, 100],
    // The part of the first count that the correction took away.
    'changed-article': [Math.round(((584_000 - 181_000) / 584_000) * 100), 100],
    'deleted-post': [38, 100],
  })
})
