// Checks the plan of visits: it ends, it stays the same size every day, and it never leaves a text unchecked before it is used.
import { expect, test } from 'vitest'
import { LAST_DAY, PLAN, mustVisit, visitsOnDay } from './schedule'

test('doubles the wait after each visit, and then stops', () => {
  expect(PLAN).toEqual([1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047])
  const waits = PLAN.map((hour, index) => hour - (PLAN[index - 1] ?? 0))
  waits.slice(1).forEach((wait, index) => expect(wait).toBe(waits[index] * 2))
  expect(LAST_DAY).toBe(85)
})

test('visits a text only when the next moment of the plan arrives', () => {
  expect(mustVisit({ ageHours: 0.5, visits: 0 })).toBe(false)
  expect(mustVisit({ ageHours: 1, visits: 0 })).toBe(true)
  expect(mustVisit({ ageHours: 2, visits: 1 })).toBe(false)
  expect(mustVisit({ ageHours: 3, visits: 1 })).toBe(true)
})

test('makes one visit, and not many, when the guard was stopped for days', () => {
  // Six moments have passed. One visit answers for all of them.
  expect(mustVisit({ ageHours: 70, visits: 1 })).toBe(true)
  expect(mustVisit({ ageHours: 70, visits: 6 })).toBe(false)
})

test('goes back at any age when an alert is about to use the text', () => {
  expect(mustVisit({ ageHours: 9000, visits: PLAN.length })).toBe(false)
  expect(mustVisit({ ageHours: 9000, visits: PLAN.length, aboutToBeUsed: true })).toBe(true)
  expect(mustVisit({ ageHours: 2, visits: 1, aboutToBeUsed: true })).toBe(true)
})

test('the work of a day stops growing, and with daily visits forever it never does', () => {
  const plan = (day: number) => visitsOnDay({ day, textsPerDay: 1000, how: 'plan' })
  const daily = (day: number) => visitsOnDay({ day, textsPerDay: 1000, how: 'daily' })
  expect([plan(1), daily(1)]).toEqual([4000, 24000])
  expect([plan(365), daily(365)]).toEqual([11000, 388000])
  expect(plan(LAST_DAY + 1)).toBe(11000)
  expect(plan(LAST_DAY)).toBe(10000)
  expect(daily(730)).toBeGreaterThan(daily(365))
})
