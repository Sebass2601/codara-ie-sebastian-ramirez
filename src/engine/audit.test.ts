// Checks the audit record: its window, its completeness and its gate. It must never give a figure that nobody can prove.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { auditOf } from './audit'
import { percent } from './format'
import { checkReading } from './guard'
import { openList } from './reader'
import { run } from './run'
import { pick } from './story'
import { contract, inventedCopy, inventedExamples as examples } from './testing'
import type { SavedCopy, Source } from './types'

const real = data as SavedCopy
const original = openList(inventedCopy)
const bookmark = inventedCopy.bookmark.updated
const [a, , b] = inventedCopy.contracts
const startedAt = '2030-01-01T13:00'

const audit = (saved = [a, b], source: Source = original) => {
  const audits = pick(checkReading({ source, bookmark, startedAt, client: 'construction', saved }), 'audited')
  expect(audits).toHaveLength(1)
  return audits[0].audit
}

test('writes one audit for every reading, even when nothing is wrong', () => {
  expect(audit()).toEqual({
    window: { after: bookmark, upTo: startedAt },
    published: 2,
    arrived: 2,
    recovered: 0,
    repeated: 0,
    completeness: { before: 1, after: 1 },
    gate: 'open',
  })
})

test('measures the completeness before and after the recovery', () => {
  expect(audit([a])).toMatchObject({ arrived: 1, recovered: 1, completeness: { before: 0.5, after: 1 }, gate: 'open' })
})

test('keeps the gate closed when a gap could not be recovered', () => {
  let visits = 0
  const stops: Source = { readPage: (page) => (page === 3 && ++visits > 1 ? null : original.readPage(page)) }
  expect(audit([a], stops)).toMatchObject({ completeness: { before: 0.5, after: 0.5 }, gate: 'closed' })
})

test('gives no completeness when the list could not be read back to the bookmark', () => {
  const onlyFirstPage: Source = { readPage: (page) => (page === 1 ? original.readPage(1) : null) }
  // One of one looks perfect, but nobody knows how many there are.
  expect(audit([a], onlyFirstPage)).toMatchObject({ published: null, completeness: null, gate: 'closed' })
})

test('keeps the gate closed while a repeated contract waits for a person', () => {
  expect(audit([a, a, b])).toMatchObject({ arrived: 2, repeated: 1, completeness: { before: 1, after: 1 }, gate: 'closed' })
})

test('calls an empty window complete, because it was read to the end', () => {
  const facts = { window: { after: '', upTo: '' }, published: 0, arrived: 0, recovered: 0, repeated: 0, reachedBookmark: true }
  expect(auditOf(facts)).toMatchObject({ completeness: { before: 1, after: 1 }, gate: 'open' })
})

test('does not judge what was published after the reading began', () => {
  const later = contract('later', 1, '2030-01-01T13:30')
  const grown: Source = {
    readPage(number) {
      const page = original.readPage(number)
      return number === 1 && page ? { ...page, newest: later.updated, contracts: [later, ...page.contracts] } : page
    },
  }
  const steps = checkReading({ source: grown, bookmark, startedAt, client: 'construction', saved: [a, b] })
  expect(pick(steps, 'reported')).toEqual([])
  expect(pick(steps, 'compared')[0].missing).toEqual([])
})

test('puts the real figures of the demo in the report of the team', () => {
  const trace = run({ copy: real, examples, client: 'construction', fault: 'lose-pages', guardOn: true })
  const [{ report }] = pick(trace, 'reported')
  expect(report.audit).toEqual(pick(trace, 'audited')[0].audit)
  expect(report.audit).toMatchObject({ published: 81, arrived: 30, recovered: 51, gate: 'open' })
  expect(percent(report.audit!.completeness!.before)).toBe('37%')
  expect(percent(report.audit!.completeness!.after)).toBe('100%')
})

test('never rounds an incomplete reading up to 100%', () => {
  expect(percent(0.9999)).toBe('99%')
  expect(percent(1)).toBe('100%')
  // Computers write 0.29 * 100 as 28.999999999999996.
  expect(percent(0.29)).toBe('29%')
})
