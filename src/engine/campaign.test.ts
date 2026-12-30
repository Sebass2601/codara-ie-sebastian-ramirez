// Checks the campaign: it breaks one thing at a time in every possible place, and it must be able to fail.
import { afterEach, expect, test, vi } from 'vitest'
import contracts from '../../data/contracts.json'
import examples from '../../data/examples.json'
import { runCampaign } from './campaign'
import * as guard from './guard'
import * as matchGuard from './matchGuard'
import { inventedCopy, inventedExamples } from './testing'
import type { SavedCopy } from './types'

const real = { copy: contracts as SavedCopy, examples }
afterEach(() => vi.restoreAllMocks())

test('breaks every contract, every page and every fact of the real copy, one at a time', () => {
  const { faults } = runCampaign(real)
  const injected = Object.fromEntries(faults.map(({ id, injected }) => [id, injected]))
  // 101 contracts, 4 facts in each one, and the 7 ways of losing some of the 3 pages, for 2 clients.
  expect(injected).toMatchObject({ contract: 101, pages: 14, repeated: 101, fact: 404 })
  expect(injected.sentence).toBeGreaterThan(0)
  expect(injected.gone).toBe(2)
})

test('the guard finds and solves every one of them', () => {
  for (const { injected, found, solved } of runCampaign(real).faults) {
    expect(found).toBe(injected)
    expect(solved).toBe(injected)
  }
})

test('the guard stays silent in every healthy run, even if the source publishes during the reading', () => {
  const { healthy } = runCampaign(real)
  expect(healthy.runs).toBeGreaterThan(80)
  expect(healthy.falseAlarms).toBe(0)
})

test('works with another copy', () => {
  const { faults, healthy } = runCampaign({ copy: inventedCopy, examples: inventedExamples })
  expect(faults.every(({ injected, found }) => injected > 0 && found === injected)).toBe(true)
  expect(healthy.falseAlarms).toBe(0)
})

test('notices a guard that only counts, because a repeated contract can hide a missing one', () => {
  vi.spyOn(guard, 'checkReading').mockImplementation(() => [])
  const found = Object.fromEntries(runCampaign(real).faults.map(({ id, found }) => [id, found]))
  expect(found).toMatchObject({ contract: 0, pages: 0, repeated: 0 })
  expect(found.fact).toBe(404)
})

test('notices a guard that forgets one fact', () => {
  const check = matchGuard.checkScreen
  vi.spyOn(matchGuard, 'checkScreen').mockImplementation((input) =>
    check(input).map((step) =>
      step.kind === 'differs' ? { ...step, differences: step.differences.filter(({ fact }) => fact !== 'body') } : step,
    ),
  )
  const fact = runCampaign(real).faults.find(({ id }) => id === 'fact')!
  expect(fact.found).toBe(303)
})

test('counts a false alarm when the guard has no window', () => {
  const check = guard.checkReading
  vi.spyOn(guard, 'checkReading').mockImplementation((input) => check({ ...input, startedAt: '9999' }))
  expect(runCampaign(real).healthy.falseAlarms).toBeGreaterThan(0)
})
