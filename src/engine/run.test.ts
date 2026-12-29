// Checks the whole engine on the real copy, from the list to the report.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { run } from './run'
import { inventedCopy } from './testing'
import type { SavedCopy, TraceStep } from './types'

const copy = data as SavedCopy
const kinds = (trace: TraceStep[]) => trace.map(({ kind }) => kind)
const compared = (trace: TraceStep[]) => trace.filter((step) => step.kind === 'compared')

test('returns 30 construction contracts to 81', () => {
  const trace = run({ copy, client: 'construction', fault: 'lose-pages', guardOn: true })
  expect(compared(trace)).toMatchObject([
    { published: 81, saved: 30 },
    { published: 81, saved: 81, missing: [] },
  ])
  expect(trace.flatMap((step) => (step.kind === 'recovered' ? [[step.page, step.ids.length]] : []))).toEqual([
    [2, 22],
    [3, 29],
  ])
  expect(trace.at(-1)).toMatchObject({ kind: 'reported', report: { missing: 51, recovered: 51 } })
})

test('returns 6 software contracts to 20', () => {
  const trace = run({ copy, client: 'software', fault: 'lose-pages', guardOn: true })
  expect(compared(trace)).toMatchObject([{ published: 20, saved: 6 }, { published: 20, saved: 20 }])
})

test('stays at 30 without the guard, and nothing in the trace says that something is wrong', () => {
  const trace = run({ copy, client: 'construction', fault: 'lose-pages', guardOn: false })
  expect(kinds(trace)).toEqual(['published', 'read', 'stopped'])
  expect(trace[0]).toHaveProperty('ids.length', 81)
  expect(trace[1]).toHaveProperty('ids.length', 30)
  expect(trace[2]).toEqual({ kind: 'stopped', page: 1 })
})

test('reports nothing after a healthy reading', () => {
  const trace = run({ copy, client: 'construction', fault: 'none', guardOn: true })
  expect(kinds(trace)).toEqual(['published', 'read', 'read', 'read', 'stopped', 'compared', 'marked'])
  expect(trace.at(-1)).toMatchObject({ state: 'complete' })
})

test('works with another list', () => {
  const trace = run({ copy: inventedCopy, client: 'construction', fault: 'lose-pages', guardOn: true })
  expect(compared(trace)).toMatchObject([{ published: 2, saved: 1 }, { published: 2, saved: 2 }])
})
