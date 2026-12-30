// Checks that the guard compares what a client sees with the source, and that it calls something a pattern only with proof.
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { breakScreen } from './breaker'
import { checkScreen } from './matchGuard'
import { openList } from './reader'
import { contract } from './testing'
import type { Contract, SavedCopy, Source, TraceStep } from './types'

const real = data as SavedCopy
const own = real.contracts.filter(({ sector }) => sector === 'construction')

const list = (contracts: Contract[]): Source => ({
  readPage: (page) => (page === 1 ? { page, newest: '2030-01-01T13:00', contracts } : null),
})
const step = <Kind extends TraceStep['kind']>(steps: TraceStep[], kind: Kind) =>
  steps.find((one): one is Extract<TraceStep, { kind: Kind }> => one.kind === kind)

// Five invented contracts. Each one costs a different amount, so that only a real pattern looks like one.
const five = ['a', 'b', 'c', 'd', 'e'].map((id, index) => ({
  ...contract(id, 1, '2030-01-01T13:00'),
  amountEur: 100 + index,
  deadline: `2030-02-0${index + 3}T10:00`,
}))

test('finds exactly the deadlines that were damaged, and nothing else', () => {
  const shown = breakScreen(own, 'swapped-dates')
  const damaged = own.filter((one, index) => one.deadline !== shown[index].deadline).map(({ id }) => id)
  const found = step(checkScreen({ source: openList(real), shown }), 'differs')!
  expect(damaged).not.toHaveLength(0)
  expect(found.checked).toBe(own.length)
  expect(found.differences.map(({ id }) => id)).toEqual(damaged)
  expect(new Set(found.differences.map(({ fact }) => fact))).toEqual(new Set(['deadline']))
})

test('says nothing to the team when the screen matches the source', () => {
  expect(checkScreen({ source: list(five), shown: five })).toEqual([
    { kind: 'differs', checked: 5, differences: [] },
    { kind: 'marked', topic: 'Public contracts', state: 'complete' },
  ])
})

test('reports the pattern when the same mistake repeats', () => {
  const steps = checkScreen({ source: list(five), shown: breakScreen(five, 'swapped-dates') })
  expect(step(steps, 'pattern')).toEqual({ kind: 'pattern', fact: 'deadline', how: 'day and month swapped', ids: ['a', 'b', 'c', 'd', 'e'] })
  expect(step(steps, 'reported')!.report.pattern).toBe('The same mistake in all 5: day and month swapped.')
  expect(step(steps, 'marked')!.state).toBe('corrected')
})

test('does not call one mistake a pattern', () => {
  const shown = five.map((one, index) => (index === 0 ? { ...one, amountEur: 7 } : one))
  const steps = checkScreen({ source: list(five), shown })
  expect(step(steps, 'pattern')).toBeUndefined()
  expect(step(steps, 'reported')!.report).toMatchObject({
    problem: '1 fact on the screen did not match the source.',
    pattern: 'None yet. One mistake can be an accident.',
  })
})

test('does not call two equal mistakes a pattern', () => {
  const two = five.slice(0, 2)
  const steps = checkScreen({ source: list(two), shown: breakScreen(two, 'swapped-dates') })
  expect(step(steps, 'pattern')).toBeUndefined()
  expect(step(steps, 'reported')!.report.pattern).toBe('None yet. Too few of the mistakes are the same.')
})

test('does not call different mistakes a pattern, even when there are many', () => {
  const shown = five.map((one, index) => ({ ...one, amountEur: one.amountEur + index + 1 }))
  const steps = checkScreen({ source: list(five), shown })
  expect(step(steps, 'differs')!.differences).toHaveLength(5)
  expect(step(steps, 'pattern')).toBeUndefined()
  expect(step(steps, 'reported')!.report.pattern).toBe('None yet. Too few of the mistakes are the same.')
})

test('recognises a pattern that the demo never breaks, such as an amount without its decimal point', () => {
  const shown = five.map((one) => ({ ...one, amountEur: one.amountEur * 100 }))
  const steps = checkScreen({ source: list(five), shown })
  expect(step(steps, 'pattern')).toMatchObject({ fact: 'amountEur', how: '100 times too big' })
})

test('counts how many mistakes follow the pattern when some do not', () => {
  const shown = breakScreen(five, 'swapped-dates').map((one, index) => (index === 0 ? { ...one, title: 'Other' } : one))
  const { report } = step(checkScreen({ source: list(five), shown }), 'reported')!
  expect(report.pattern).toBe('The same mistake in 5 of 6: day and month swapped.')
})

test('corrects the screen with what the source says', () => {
  const steps = checkScreen({ source: list(five), shown: breakScreen(five, 'swapped-dates') })
  expect(step(steps, 'corrected')!.ids).toEqual(['a', 'b', 'c', 'd', 'e'])
})

test.each([
  ['does not answer', () => { throw new Error('no answer') }],
  ['no longer has them', () => null],
])('never says that the screen matches when the source %s', (_, readPage) => {
  const steps = checkScreen({ source: { readPage }, shown: five })
  expect(step(steps, 'marked')!.state).toBe('being checked')
  expect(step(steps, 'reported')!.report).toMatchObject({
    problem: '5 contracts could not be compared with the source.',
    certainty: 'suspected',
  })
})

test('the report holds no title, amount or date of the client', () => {
  const { report } = step(checkScreen({ source: openList(real), shown: breakScreen(own, 'swapped-dates') }), 'reported')!
  const words = JSON.stringify(report)
  for (const { title, id, deadline } of own) for (const secret of [title, id, deadline]) expect(words).not.toContain(secret)
})

test('cannot know what the breaker did', () => {
  const code = readFileSync(new URL('./matchGuard.ts', import.meta.url), 'utf8')
  expect(code).not.toMatch(/fault|breaker|breakScreen/i)
  // Its other imports are already followed from guard.ts.
  const imports = [...code.matchAll(/from '\.\/(\w+)'/g)].map(([, file]) => file).sort()
  expect(imports).toEqual(['guard', 'report', 'types'])
})
