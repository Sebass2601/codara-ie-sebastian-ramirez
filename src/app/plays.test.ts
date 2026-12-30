// Checks that each client gets runs over its own contracts, with and without the guard.
import { expect, test } from 'vitest'
import { CLIENTS } from '../engine/types'
import { contracts, plays } from './plays'

test('each client gets runs over its own contracts, and no others', () => {
  for (const client of CLIENTS) {
    const own = contracts[client].map(({ id }) => id).sort()
    expect(own).not.toHaveLength(0)
    for (const { without, guarded } of [plays[client]['lose-pages']!, plays[client]['swapped-dates']!]) {
      for (const trace of [without, guarded]) {
        const published = trace.find((step) => step.kind === 'published')
        expect(published?.kind === 'published' && [...published.ids].sort()).toEqual(own)
      }
    }
  }
})

test('the runs without the guard have no report, and the others have one', () => {
  for (const client of CLIENTS) {
    for (const { without, guarded } of Object.values(plays[client])) {
      expect(without.some(({ kind }) => kind === 'reported')).toBe(false)
      expect(guarded.some(({ kind }) => kind === 'reported')).toBe(true)
    }
  }
})

test('the article and the post belong only to client A', () => {
  expect(Object.keys(plays.construction)).toEqual(['lose-pages', 'swapped-dates', 'changed-article', 'deleted-post'])
  expect(Object.keys(plays.software)).toEqual(['lose-pages', 'swapped-dates'])
})
