// Checks that the drill proves something: it passes with the guard, and it fails without it or with a weaker one.
import { execFileSync } from 'node:child_process'
import { afterEach, expect, test, vi } from 'vitest'
import contracts from '../../data/contracts.json'
import examples from '../../data/examples.json'
import gazette from '../../data/gazette.json'
import { REHEARSALS, runDrill } from './drill'
import * as guard from './guard'
import * as matchGuard from './matchGuard'
import { inventedCopy, inventedExamples } from './testing'
import type { SavedCopy } from './types'

const saved = { copy: contracts as SavedCopy, examples, gazette: JSON.stringify(gazette) }
const drill = (guardOn: boolean) => runDrill({ ...saved, guardOn })
const passed = (results: { id: string; passed: boolean }[]) => results.filter((result) => result.passed).map(({ id }) => id)

afterEach(() => vi.restoreAllMocks())

test('every rehearsal passes with the guard', () => {
  expect(REHEARSALS).toHaveLength(8)
  expect(passed(drill(true))).toEqual(REHEARSALS.map(({ id }) => id))
})

test('only "break nothing" passes without the guard', () => {
  expect(passed(drill(false))).toEqual(['none'])
})

test('says what the team would read in each report, and nothing when all is well', () => {
  const said = Object.fromEntries(drill(true).map(({ id, said }) => [id, said]))
  expect(said['lose-pages']).toBe('Report: 51 contracts from pages 2 and 3 did not arrive.')
  expect(said['empty-answer']).toBe('Report: Nothing arrived, but the list has 81 contracts.')
  expect(said['repeated-page']).toBe('Report: 30 contracts arrived more than once.')
  expect(said['swapped-dates']).toBe('Report: 12 facts on the screen did not match the source. The same mistake in all 12: day and month swapped.')
  expect(said['none']).toBe('No report.')
  expect(drill(false).every(({ said }) => said === 'No report.')).toBe(true)
})

test('shows every check with what it expected and what it got, and passes only if all of them do', () => {
  for (const guardOn of [true, false]) {
    for (const { checks, passed } of drill(guardOn)) {
      expect(checks.length).toBeGreaterThan(1)
      expect(passed).toBe(checks.every((check) => check.passed))
    }
  }
  const recovered = (guardOn: boolean) => drill(guardOn)[0].checks.find(({ what }) => what === 'Contracts recovered by the guard')
  expect(recovered(true)).toEqual({ what: 'Contracts recovered by the guard', expected: '51', got: '51', passed: true })
  expect(recovered(false)).toEqual({ what: 'Contracts recovered by the guard', expected: '51', got: '0', passed: false })
})

test('does not accept the right number of contracts when they are not the same ones', () => {
  const real = guard.checkReading
  vi.spyOn(guard, 'checkReading').mockImplementation((input) =>
    real(input).map((step) => (step.kind === 'recovered' ? { ...step, ids: step.ids.map((id) => `${id} other`) } : step)),
  )
  const [{ passed, checks }] = drill(true)
  expect(passed).toBe(false)
  expect(checks.find((check) => !check.passed)).toMatchObject({ expected: '51', got: '51, but not the same ones' })
})

test('works with another copy', () => {
  const results = runDrill({ copy: inventedCopy, examples: inventedExamples, gazette: saved.gazette, guardOn: true })
  expect(passed(results)).toHaveLength(8)
})

test('fails when the guard finds the gap but recovers less than it says', () => {
  const real = guard.checkReading
  vi.spyOn(guard, 'checkReading').mockImplementation((input) =>
    real(input).map((step) => (step.kind === 'recovered' ? { ...step, ids: step.ids.slice(1) } : step)),
  )
  expect(passed(drill(true))).not.toContain('lose-pages')
})

test('fails when the guard sees the wrong dates but misses one of them, or misses the pattern', () => {
  const real = matchGuard.checkScreen
  const spy = vi.spyOn(matchGuard, 'checkScreen')
  spy.mockImplementation((input) => real({ ...input, shown: input.shown.slice(8) }))
  expect(passed(drill(true))).not.toContain('swapped-dates')
  spy.mockImplementation((input) => real(input).filter(({ kind }) => kind !== 'pattern'))
  expect(passed(drill(true))).not.toContain('swapped-dates')
})

test('counts a guard that stops with an error as a failure, and still runs the rest', () => {
  vi.spyOn(guard, 'checkDocument').mockImplementation(() => {
    throw new Error('broken guard')
  })
  const results = drill(true)
  expect(results).toHaveLength(8)
  expect(passed(results)).toEqual(['lose-pages', 'empty-answer', 'repeated-page', 'swapped-dates', 'alone', 'none'])
  expect(results.find(({ id }) => id === 'deleted-post')?.said).toBe('The guard stopped with an error.')
})

test('runs in the terminal, and ends with an error when a rehearsal fails', () => {
  const terminal = (...options: string[]) => execFileSync('node', ['scripts/drill.mjs', ...options], { encoding: 'utf8', stdio: 'pipe' })
  expect(terminal()).toContain('8 of 8 passed')
  expect(terminal()).toContain('Contracts recovered by the guard: expected 51, got 51')
  expect(terminal()).toContain('Lose one contract: 101 made, 101 found, 101 solved')
  expect(terminal()).toMatch(/Healthy runs: \d+, false alarms: 0/)
  let failure: { status?: number; stdout?: string } = {}
  try {
    terminal('--guard-off')
  } catch (error) {
    failure = error as typeof failure
  }
  expect(failure.status).toBe(1)
  expect(failure.stdout).toContain('1 of 8 passed')
})
