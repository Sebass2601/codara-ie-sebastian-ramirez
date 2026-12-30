// Checks that the breaker damages only what the reader receives, and that the reader does not complain.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { breakGazette, breakScreen, breakSource } from './breaker'
import { readGazette } from './gazetteReader'
import { listsFile } from './gazetteTesting'
import { openList, readNew } from './reader'
import { idsOf, inventedCopy } from './testing'
import type { SavedCopy } from './types'

const real = data as SavedCopy

test('leaves 30 construction and 6 software contracts after losing two pages, without an error', () => {
  const broken = breakSource(openList(real), 'lose-pages')
  expect(idsOf(readNew(broken, real.bookmark.updated, 'construction'))).toHaveLength(30)
  expect(idsOf(readNew(broken, real.bookmark.updated, 'software'))).toHaveLength(6)
})

test('loses pages of any other list too', () => {
  const broken = breakSource(openList(inventedCopy), 'lose-pages')
  expect(idsOf(readNew(broken, inventedCopy.bookmark.updated, 'construction'))).toEqual(['a'])
})

test('leaves the original complete, so that the guard can ask it again', () => {
  const before = structuredClone(real)
  const original = openList(real)
  readNew(breakSource(original, 'lose-pages'), real.bookmark.updated, 'construction')
  expect(idsOf(readNew(original, real.bookmark.updated, 'construction'))).toHaveLength(81)
  expect(real).toEqual(before)
})

test('changes nothing when there is no fault', () => {
  const healthy = breakSource(openList(real), 'none')
  expect(idsOf(readNew(healthy, real.bookmark.updated, 'construction'))).toHaveLength(81)
})

test('answers "all good" with an empty list', () => {
  const broken = breakSource(openList(real), 'empty-answer')
  expect(readNew(broken, real.bookmark.updated, 'construction')).toEqual([{ page: 1, contracts: [] }])
})

test('sends page 1 twice, and then the rest', () => {
  const broken = breakSource(openList(real), 'repeated-page')
  const pages = readNew(broken, real.bookmark.updated, 'construction').map(({ contracts }) => contracts.length)
  expect(pages).toEqual([30, 30, 22, 29])
})

test('sends a part alone when it has a single element, as the real gazette does', () => {
  const broken = breakGazette(listsFile)
  expect(readGazette(listsFile)).toHaveLength(2)
  expect(readGazette(broken)).toHaveLength(0)
  expect(broken).toContain('BOE-A-2030-2')
})

test('swaps the day and the month only when the result is still a date', () => {
  const [ambiguous, clear, same] = ['2030-02-03T10:00', '2030-02-13T10:00', '2030-02-02T10:00'].map((deadline) => ({
    ...inventedCopy.contracts[0],
    deadline,
  }))
  const shown = breakScreen([ambiguous, clear, same], 'swapped-dates')
  expect(shown.map(({ deadline }) => deadline)).toEqual(['2030-03-02T10:00', '2030-02-13T10:00', '2030-02-02T10:00'])
  expect(ambiguous.deadline).toBe('2030-02-03T10:00')
})

test('shows the contracts as they are when there is no fault', () => {
  expect(breakScreen(real.contracts, 'none')).toEqual(real.contracts)
})
