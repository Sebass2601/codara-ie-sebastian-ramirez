// Checks that the technical page answers every question of the guard, and says only what the engine does.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { CONCEPTS } from '../engine/concepts'
import { HOW_OFTEN } from '../engine/howItWorks'
import { FACTS, PATTERN_FROM } from '../engine/types'
import { QUESTIONS } from './questions'
import { ToolDetail } from './ToolDetail'

const html = renderToStaticMarkup(<ToolDetail onBack={() => {}} onDone={() => {}} onWeek={() => {}} />)

test('says that this is a real program, with its technology, and where to run it', () => {
  for (const words of ['real program', 'TypeScript', 'Node.js', 'no AI', 'Run it yourself']) expect(html).toContain(words)
})

test('the engine really uses no other library', () => {
  const files = readdirSync('src/engine').filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
  const imports = files.flatMap((file) => [...readFileSync(`src/engine/${file}`, 'utf8').matchAll(/from '([^']+)'/g)])
  expect(imports.length).toBeGreaterThan(0)
  for (const [, from] of imports) expect(from).toMatch(/^(\.|node:)/)
})

test('says how the guard finds and solves each question, with the script of each step', () => {
  const rows = html.match(/<tr data-question.*?<\/tr>/gs)!
  expect(rows).toHaveLength(QUESTIONS.length)
  rows.forEach((row, index) => {
    expect(row).toContain(QUESTIONS[index].ask)
    const steps = row.match(/<td.*?<\/td>/gs)!
    expect(steps).toHaveLength(2)
    for (const step of steps) {
      const files = [...step.matchAll(/blob\/main\/([^"]+)"/g)].map(([, file]) => file)
      expect(files.length).toBeGreaterThan(0)
      for (const file of files) expect(existsSync(file)).toBe(true)
    }
  })
})

test('takes from the engine what it compares and when a mistake is a pattern', () => {
  expect(FACTS).toEqual(['title', 'body', 'amountEur', 'deadline'])
  expect(html).toContain('title, public body, amount and deadline')
  expect(html).toContain(`${PATTERN_FROM} equal mistakes`)
})

test('says what happens when the guard cannot be sure', () => {
  expect(html).toContain('never says “complete” without proof')
})

test('says how often the guard looks again, with the same words as the stories', () => {
  expect(html).toContain(HOW_OFTEN)
})

test('names the engineering concept of each step, with its public source', () => {
  for (const { name, url } of [CONCEPTS.reconciliation, CONCEPTS.backfill, CONCEPTS.grouping, CONCEPTS.hash, CONCEPTS.tombstone]) {
    expect(html).toContain(name)
    expect(html).toContain(`href="${url}"`)
  }
})
