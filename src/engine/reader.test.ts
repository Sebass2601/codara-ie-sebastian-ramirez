// Checks that a healthy reading brings everything new for one client, and nothing else.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { openList, readNew } from './reader'
import { idsOf, inventedCopy } from './testing'
import type { SavedCopy, Source } from './types'

const real = data as SavedCopy

test('finds 81 construction and 20 software contracts in the saved copy', () => {
  const source = openList(real)
  expect(idsOf(readNew(source, real.bookmark.updated, 'construction'))).toHaveLength(81)
  expect(idsOf(readNew(source, real.bookmark.updated, 'software'))).toHaveLength(20)
})

test('brings only what is new for this client', () => {
  const reading = readNew(openList(inventedCopy), inventedCopy.bookmark.updated, 'construction')
  expect(idsOf(reading)).toEqual(['a', 'b'])
})

test('keeps a page without contracts for this client, because it was read', () => {
  const reading = readNew(openList(inventedCopy), inventedCopy.bookmark.updated, 'construction')
  expect(reading.map(({ page }) => page)).toEqual([1, 2, 3])
})

test('asks for no page after the one that shows the bookmark was reached', () => {
  const asked: number[] = []
  const list = openList({ ...inventedCopy, pages: [...inventedCopy.pages, { page: 5, newest: '2030-01-01T08:00' }] })
  const watched: Source = {
    readPage(page) {
      asked.push(page)
      return list.readPage(page)
    },
  }
  readNew(watched, inventedCopy.bookmark.updated, 'construction')
  expect(asked).toEqual([1, 2, 3, 4])
})

test('gives a clear error when a list never ends', () => {
  const endless: Source = {
    readPage(number) {
      // Without this limit, a reader that never stops would fill the memory instead of failing the test.
      if (number > 1000) throw new Error('the reader did not stop')
      return { page: 1, newest: '2030-01-01T13:00', contracts: [] }
    },
  }
  expect(() => readNew(endless, '2030-01-01T10:00', 'construction')).toThrow('The list did not end after 100 pages')
})
