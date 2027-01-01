// Checks that the drill proves something: it passes with a good reader and a good guard, and it fails with worse ones.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import contracts from '../../data/contracts.json'
import examples from '../../data/examples.json'
import gazette from '../../data/gazette.json'
import week from '../../data/week.json'
import { READERS, REHEARSALS, runDrill } from './drill'
import { readGazetteCorrected } from './gazetteReader'
import * as guard from './guard'
import * as matchGuard from './matchGuard'
import { inventedCopy, inventedExamples } from './testing'
import type { SavedCopy } from './types'
import { dayFiles } from './week'

const saved = { copy: contracts as SavedCopy, examples, gazette: JSON.stringify(gazette), week: dayFiles(week.days) }
const drill = (guardOn: boolean) => runDrill({ ...saved, reader: READERS.corrected, guardOn }).guard
const drillReader = (reader: (text: string) => string[]) => runDrill({ ...saved, reader, guardOn: true }).reader
const passed = (results: { id: string; passed: boolean }[]) => results.filter((result) => result.passed).map(({ id }) => id)

afterEach(() => vi.restoreAllMocks())

test('the corrected reader passes every rehearsal', () => {
  const ids = passed(drillReader(READERS.corrected))
  expect(ids).toEqual(['list', 'notice-alone', 'department-alone', 'week'])
})

test('the first correction fails with a department alone and the week', () => {
  const ids = passed(drillReader(READERS['once-corrected']))
  expect(ids).toEqual(['list', 'notice-alone'])
})

test('each result says if it tests the reader or the guard', () => {
  const { reader, guard } = runDrill({ ...saved, reader: READERS.corrected, guardOn: true })
  expect(reader.map(({ tests }) => tests)).toEqual(Array(4).fill('reader'))
  expect(guard.map(({ tests }) => tests)).toEqual(Array(8).fill('guard'))
})

test('says how many notices did not arrive, and never that all is well when some are missing', () => {
  const said = (reader: (text: string) => string[]) => Object.fromEntries(drillReader(reader).map(({ id, said }) => [id, said]))
  expect(said(READERS.corrected)).toEqual({
    list: 'Every notice arrived: 3 of 3.',
    'notice-alone': 'Every notice arrived: 1 of 1.',
    'department-alone': 'Every notice arrived: 2 of 2.',
    week: 'Every notice arrived: 1,292 of 1,292.',
  })
  expect(said(READERS['once-corrected'])).toMatchObject({
    'department-alone': 'Did not arrive: 2 of 2 notices.',
    week: 'Did not arrive: 26 of 1,292 notices.',
  })
})

test('does not accept a reader that saves the right number of notices when they are not the same ones', () => {
  const results = drillReader((text) => readGazetteCorrected(text).map((id) => `${id}0`))
  expect(passed(results)).toEqual([])
  expect(results[0].checks.at(-1)).toMatchObject({ expected: '3', got: '3, but not the same ones', passed: false })
})

test('does not accept a reader that saves a notice twice, or that invents one', () => {
  const twice = drillReader((text) => [...readGazetteCorrected(text), readGazetteCorrected(text)[0]])
  const invented = drillReader((text) => [...readGazetteCorrected(text), 'BOE-A-2030-99'])
  for (const results of [twice, invented]) {
    expect(passed(results)).toEqual([])
    for (const { said } of results) expect(said).toBe('Every notice arrived, but some are repeated or are not in the original.')
  }
})

test('counts a reader that stops with an error as a failure, and still runs the rest', () => {
  const results = drillReader((text) => {
    if (readGazetteCorrected(text).length === 1) throw new Error('broken reader')
    return readGazetteCorrected(text)
  })
  expect(passed(results)).toEqual(['list', 'department-alone', 'week'])
  expect(results[1]).toMatchObject({ passed: false, said: 'The test of the reader stopped with an error.' })
})

test('does not pass a week that the guard could not count', () => {
  const cut = { ...saved, reader: READERS.corrected, guardOn: true }
  const strange = JSON.stringify({ data: { sumario: { diario: [{ seccion: [{ nota: '/txt.php?id=BOE-A-2030-7' }] }] } } })
  for (const files of [[], [{ date: '2030-01-01', text: null }], [{ date: '2030-01-01', text: strange }]]) {
    const result = runDrill({ ...cut, week: files }).reader.find(({ id }) => id === 'week')
    expect(result).toMatchObject({ passed: false, said: 'The guard could not count every notice, so this proves nothing.' })
  }
})

test('the reader changes nothing in the group of the guard, and the guard changes nothing in the group of the reader', () => {
  const run = (reader: (text: string) => string[], guardOn: boolean) => runDrill({ ...saved, reader, guardOn })
  const all = run(READERS.corrected, true)
  expect(run(READERS['once-corrected'], true).guard).toEqual(all.guard)
  expect(run(READERS.corrected, false).reader).toEqual(all.reader)
})

test('the engine imports nothing from the app', () => {
  const files = readdirSync('src/engine').filter((file) => !file.endsWith('.test.ts'))
  for (const file of files) expect(readFileSync(`src/engine/${file}`, 'utf8'), file).not.toMatch(/from '[^']*\/app\//)
})

test('every rehearsal passes with the guard', () => {
  expect(REHEARSALS.guard).toHaveLength(8)
  expect(passed(drill(true))).toEqual(REHEARSALS.guard.map(({ id }) => id))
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
  const { guard } = runDrill({ ...saved, copy: inventedCopy, examples: inventedExamples, reader: READERS.corrected, guardOn: true })
  expect(passed(guard)).toHaveLength(8)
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

const terminal = (...options: string[]) => execFileSync('node', ['scripts/drill.mjs', ...options], { encoding: 'utf8', stdio: 'pipe' })

function failureOf(option: string) {
  try {
    terminal(option)
  } catch (error) {
    return error as { status: number; stdout: string }
  }
  throw new Error(`The terminal did not end with an error: ${option}`)
}

test('runs the two groups in the terminal, first the reader and then the guard', () => {
  const text = terminal()
  expect(text).toMatch(/The reader[^]*4 of 4 passed[^]*The guard[^]*8 of 8 passed/)
  expect(text).toContain('Notices that did not arrive: expected 0, got 0')
  expect(text).toContain('Contracts recovered by the guard: expected 51, got 51')
  expect(text).toContain('Lose one contract: 101 made, 101 found, 101 solved')
  expect(text).toMatch(/Healthy runs: \d+, false alarms: 0/)
})

test('ends with an error in the terminal when the guard fails', () => {
  const { status, stdout } = failureOf('--guard-off')
  expect(status).toBe(1)
  expect(stdout).toContain('4 of 4 passed')
  expect(stdout).toContain('1 of 8 passed')
})

test('ends with an error in the terminal when only the reader fails', () => {
  const { status, stdout } = failureOf('--first-correction')
  expect(status).toBe(1)
  expect(stdout).toContain('2 of 4 passed')
  expect(stdout).toContain('8 of 8 passed')
})
