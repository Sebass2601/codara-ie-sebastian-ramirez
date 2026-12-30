// Checks that the client gets runs over its own contracts, with and without the guard.
import { expect, test } from 'vitest'
import { contracts, plays } from './plays'

test('every run uses the contracts of this client, and no others', () => {
  const own = contracts.map(({ id }) => id).sort()
  expect(own).not.toHaveLength(0)
  for (const { without, guarded } of [plays['lose-pages']!, plays['swapped-dates']!]) {
    for (const trace of [without, guarded]) {
      const published = trace.find((step) => step.kind === 'published')
      expect(published?.kind === 'published' && [...published.ids].sort()).toEqual(own)
    }
  }
})

test('the runs without the guard have no report, and the others have one', () => {
  for (const { without, guarded } of Object.values(plays)) {
    expect(without.some(({ kind }) => kind === 'reported')).toBe(false)
    expect(guarded.some(({ kind }) => kind === 'reported')).toBe(true)
  }
})

test('there is a story for each of the four questions', () => {
  expect(Object.keys(plays)).toEqual(['lose-pages', 'swapped-dates', 'changed-article', 'deleted-post'])
})
