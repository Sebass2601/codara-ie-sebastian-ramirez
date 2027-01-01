// Checks the step of the week that tests the guard: why it exists, what it uses, and that no result is written by hand.
import { existsSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { examples, gazette, savedCopy } from '../app/savedCopy'
import { weekFiles } from '../app/week'
import { READERS, REHEARSALS, runDrill } from '../engine/drill'
import { GuardDrill, sayGuard } from './GuardDrill'

const page = renderToStaticMarkup(<GuardDrill rehearsals={REHEARSALS.guard} />)
const words = page.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')

test('says first that the guard judges the correction, and then the other reasons', () => {
  const reasons = [...page.matchAll(/<li data-reason[^>]*>\s*<b>([^<]+)</g)].map(([, reason]) => reason)
  expect(reasons).toEqual(['It judges the correction', 'It fails in silence', 'A wrong answer reaches every client', 'Its code can change too'])
})

test('shows every rehearsal of the guard, and no result before somebody runs it', () => {
  const shown = [...page.matchAll(/data-rehearsal="([^"]*)"/g)].map(([, id]) => id)
  expect(shown).toEqual(REHEARSALS.guard.map(({ id }) => id))
  expect(words).not.toMatch(/Passed|Failed|\d of \d/)
})

test('says that the two drills run after a change of the reader, and also of the guard', () => {
  expect(words).toContain('Run both drills after each change of the reader or of the guard')
})

test('runs the drill with the guard and without it', () => {
  const buttons = [...page.matchAll(/<button[^>]*>([^<]*)</g)].map(([, text]) => text)
  expect(buttons).toEqual(['Run the drill', 'Run it without the guard'])
  expect(page).toMatch(/<button[^>]*data-calls="true"[^>]*>Run the drill</)
})

test('links the real guard and the command, and the guard never uses the file that breaks the copy', () => {
  for (const file of ['src/engine/guard.ts', 'scripts/drill.mjs']) {
    expect(existsSync(file)).toBe(true)
    expect(page).toContain(`blob/main/${file}`)
  }
  expect(readFileSync('src/engine/guard.ts', 'utf8')).not.toContain('./breaker')
})

test('says what each run means, with the numbers of the engine', () => {
  const run = (guardOn: boolean) =>
    runDrill({ copy: savedCopy, examples, gazette, week: weekFiles, reader: READERS.corrected, guardOn }).guard
  expect(sayGuard(run(true), true)).toBe('8 of 8 passed. The guard still notices.')
  expect(sayGuard(run(false), false)).toBe('1 of 8 passed. Without the guard, nobody notices the other 7.')
})
