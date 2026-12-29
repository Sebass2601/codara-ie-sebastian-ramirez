// Checks that the drill proves something: it passes with the guard, and it fails without it or with a weaker one.
import { execFileSync } from 'node:child_process'
import { afterEach, expect, test, vi } from 'vitest'
import contracts from '../../data/contracts.json'
import examples from '../../data/examples.json'
import gazette from '../../data/gazette.json'
import { REHEARSALS, runDrill } from './drill'
import * as guard from './guard'
import { inventedCopy, inventedExamples } from './testing'
import type { SavedCopy } from './types'

const saved = { copy: contracts as SavedCopy, examples, gazette: JSON.stringify(gazette) }
const drill = (guardOn: boolean) => runDrill({ ...saved, guardOn })
const passed = (results: { id: string; passed: boolean }[]) => results.filter((result) => result.passed).map(({ id }) => id)

afterEach(() => vi.restoreAllMocks())

test('every rehearsal passes with the guard', () => {
  expect(REHEARSALS).toHaveLength(7)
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
  expect(said['none']).toBe('No report.')
  expect(drill(false).every(({ said }) => said === 'No report.')).toBe(true)
})

test('works with another copy', () => {
  const results = runDrill({ copy: inventedCopy, examples: inventedExamples, gazette: saved.gazette, guardOn: true })
  expect(passed(results)).toHaveLength(7)
})

test('fails when the guard finds the gap but recovers less than it says', () => {
  const real = guard.checkReading
  vi.spyOn(guard, 'checkReading').mockImplementation((input) =>
    real(input).map((step) => (step.kind === 'recovered' ? { ...step, ids: step.ids.slice(1) } : step)),
  )
  expect(passed(drill(true))).not.toContain('lose-pages')
})

test('counts a guard that stops with an error as a failure, and still runs the rest', () => {
  vi.spyOn(guard, 'checkDocument').mockImplementation(() => {
    throw new Error('broken guard')
  })
  const results = drill(true)
  expect(results).toHaveLength(7)
  expect(passed(results)).toEqual(['lose-pages', 'empty-answer', 'repeated-page', 'alone', 'none'])
  expect(results.find(({ id }) => id === 'deleted-post')?.said).toBe('The guard stopped with an error.')
})

test('runs in the terminal, and ends with an error when a rehearsal fails', () => {
  const terminal = (...options: string[]) => execFileSync('node', ['scripts/drill.mjs', ...options], { encoding: 'utf8', stdio: 'pipe' })
  expect(terminal()).toContain('7 of 7 passed')
  let failure: { status?: number; stdout?: string } = {}
  try {
    terminal('--guard-off')
  } catch (error) {
    failure = error as typeof failure
  }
  expect(failure.status).toBe(1)
  expect(failure.stdout).toContain('1 of 7 passed')
})
