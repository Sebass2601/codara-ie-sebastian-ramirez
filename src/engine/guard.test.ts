// Checks that the guard finds and recovers a gap, stays silent when all is well, and never says "complete" without proof.
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { checkReading } from './guard'
import { openList } from './reader'
import { contract, inventedCopy } from './testing'
import type { Source, TraceStep } from './types'

const original = openList(inventedCopy)
const bookmark = inventedCopy.bookmark.updated
const [a, , b] = inventedCopy.contracts

const check = (saved = [a], source: Source = original) =>
  checkReading({ source, bookmark, startedAt: '2030-01-01T13:00', client: 'construction', saved })

const states = (steps: TraceStep[]) => steps.flatMap((step) => (step.kind === 'marked' ? [step.state] : []))
const reports = (steps: TraceStep[]) => steps.flatMap((step) => (step.kind === 'reported' ? [step.report] : []))

test('stays silent when everything arrived', () => {
  const steps = check([a, b])
  expect(steps.slice(0, 2)).toEqual([
    { kind: 'compared', published: 2, saved: 2, missing: [] },
    { kind: 'marked', topic: 'Public contracts', state: 'complete' },
  ])
  // It leaves an audit, and no report.
  expect(steps.slice(2).map(({ kind }) => kind)).toEqual(['audited'])
})

test('finds the gap, recovers it, counts again and still reports', () => {
  const steps = check()
  expect(steps.map(({ kind }) => kind)).toEqual(['compared', 'marked', 'recovered', 'compared', 'marked', 'audited', 'reported'])
  expect(steps[0]).toEqual({ kind: 'compared', published: 2, saved: 1, missing: ['b'] })
  expect(steps[2]).toEqual({ kind: 'recovered', page: 3, ids: ['b'] })
  expect(steps[3]).toEqual({ kind: 'compared', published: 2, saved: 2, missing: [] })
  expect(states(steps)).toEqual(['updating', 'complete'])
  expect(reports(steps)).toMatchObject([{ certainty: 'confirmed', missing: 1, recovered: 1 }])
})

test('is not fooled by a repeated contract that hides a missing one', () => {
  expect(check([a, a])[0]).toEqual({ kind: 'compared', published: 2, saved: 1, missing: ['b'] })
})

test('counts each contract once, and holds the repeated ones for a person', () => {
  const steps = check([a, a, b])
  expect(steps.slice(0, 3)).toEqual([
    { kind: 'compared', published: 2, saved: 2, missing: [] },
    { kind: 'held', ids: ['a'] },
    { kind: 'marked', topic: 'Public contracts', state: 'being checked' },
  ])
  expect(reports(steps)).toMatchObject([{ certainty: 'confirmed', problem: '1 contract arrived more than once.' }])
})

test('does not call the topic complete when it recovered a gap but still holds repeated contracts', () => {
  const steps = check([a, a])
  expect(states(steps)).toEqual(['updating', 'being checked'])
  expect(reports(steps)[0].problem).toBe('1 contract from page 3 did not arrive. 1 contract arrived more than once.')
})

test('says that nothing arrived, and not that nothing happened', () => {
  expect(reports(check([]))[0].problem).toBe('Nothing arrived, but the list has 2 contracts.')
})

test('says "incomplete" when the missing page cannot be read again', () => {
  let visits = 0
  const steps = check([a], {
    // Page 3 answers once, for the comparison, and then stops answering.
    readPage: (page) => (page === 3 && ++visits > 1 ? null : original.readPage(page)),
  })
  expect(states(steps)).toEqual(['updating', 'incomplete'])
  expect(reports(steps)).toMatchObject([{ certainty: 'confirmed', missing: 1, recovered: 0 }])
})

test('never says "complete" when the original does not answer', () => {
  const steps = check([a], { readPage: () => null })
  expect(states(steps)).toEqual(['updating', 'incomplete'])
  expect(reports(steps)).toMatchObject([{ certainty: 'suspected', missing: 0, recovered: 0 }])
})

test('treats a source that fails with an error as one that does not answer', () => {
  const steps = check([a], {
    readPage() {
      throw new Error('no connection')
    },
  })
  expect(states(steps)).toEqual(['updating', 'incomplete'])
})

test('never says "complete" when the list ends before the bookmark, even if nothing seems to be missing', () => {
  const steps = check([a], { readPage: (page) => (page === 1 ? original.readPage(1) : null) })
  expect(states(steps)).toEqual(['updating', 'incomplete'])
  expect(reports(steps)).toMatchObject([{ certainty: 'suspected' }])
})

test('ends when a list repeats itself forever', () => {
  const page = { page: 1, newest: '2030-01-01T13:00', contracts: [contract('a', 1, '2030-01-01T13:00')] }
  let visits = 0
  const steps = check([a], {
    readPage() {
      // Without this limit, a guard that never stops would fill the memory instead of failing the test.
      if (++visits > 1000) throw new Error('the guard did not stop')
      return page
    },
  })
  expect(visits).toBeLessThan(1000)
  expect(states(steps)).toEqual(['updating', 'incomplete'])
})

test('cannot know what the breaker did', () => {
  // Follows every import that starts in guard.ts, because knowing through another file would also be cheating.
  const seen = new Set<string>()
  const follow = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    const code = readFileSync(new URL(`./${file}.ts`, import.meta.url), 'utf8')
    for (const [, next] of code.matchAll(/from '\.\/(\w+)'/g)) follow(next)
  }
  follow('guard')
  expect([...seen]).toContain('types')
  expect([...seen]).not.toContain('breaker')
  expect(readFileSync(new URL('./guard.ts', import.meta.url), 'utf8')).not.toMatch(/fault|break[sS]ource/i)
})
