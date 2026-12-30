// Checks what a gap does to an alert that counts, and that the guard never turns "we do not know" into "nothing new".
import { expect, test } from 'vitest'
import { ALERT_FROM, PIOS_EXAMPLE, readSignal } from './signal'

const { published, usual } = PIOS_EXAMPLE
const signal = (completeness: number, audited = false) => readSignal({ published, usual, completeness, audited })

test('gives the same figure as the public page of PIOS when everything arrives', () => {
  expect(signal(1)).toEqual({ arrived: 64, times: 4, verdict: 'alert' })
})

test('loses the alert when 30 of 81 arrive, and nobody knows', () => {
  expect(signal(30 / 81)).toEqual({ arrived: 24, times: 1.5, verdict: 'quiet' })
})

test('with the audit, a low count that is not complete cannot say "quiet"', () => {
  expect(signal(30 / 81, true).verdict).toBe('cannot say')
  expect(readSignal({ published: 16, usual, completeness: 1, audited: true }).verdict).toBe('quiet')
})

test('an alert goes out even with a gap, because what arrived is already enough', () => {
  const enough = (usual * ALERT_FROM) / published
  expect(signal(enough, true).verdict).toBe('alert')
  expect(signal(enough).verdict).toBe('alert')
})
