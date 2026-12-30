// Checks that the page opens with the story, and is honest about what it is and what it cannot do.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { CONCEPTS } from '../engine/concepts'
import Page from './page'

const html = renderToStaticMarkup(<Page />)

test('says that it is an imitation with invented clients', () => {
  expect(html).toContain('small imitation')
  expect(html).toContain('not the real PIOS')
  expect(html).toContain('the client is invented')
})

test('shows the source of the saved copy', () => {
  expect(html).toContain(data.source.name)
})

test('says what the guard cannot catch', () => {
  expect(html).toContain('What the guard cannot catch')
  for (const limit of ['A source that nobody connected', 'complete but false', 'without a list', 'between two visits']) {
    expect(html).toContain(limit)
  }
})

test('lists the eight rehearsals of the drill before anyone runs it, without a result', () => {
  expect(html).toContain('Who checks the guard?')
  expect(html).toContain('8 ways to test the guard')
  expect(html.match(/data-rehearsal=/g)).toHaveLength(8)
  expect(html).not.toMatch(/Passed|Failed/)
})

test('opens with the background, and lets anyone skip it or go step by step', () => {
  expect(html).toContain('What if your screen is wrong, and nobody knows?')
  expect(html).toContain('Skip to the story')
  const [nav] = html.match(/<nav.*?<\/nav>/s)!
  expect([...nav.matchAll(/>(\d\. [^<]+)</g)].map(([, name]) => name)).toEqual(['1. Real cases', '2. The tool', '3. The story'])
  expect(html).toMatch(/>Back<.*>Next</)
})

test('ends with the limits and the source, without a live check or a long explanation', () => {
  expect(html).not.toContain('What you are looking at')
  expect(html).not.toMatch(/<details|real source, live/)
})

test('gives a transition to every text of the opening', () => {
  expect(html).toMatch(/<h1[^>]*data-enter[^>]*>What if your screen is wrong/)
  expect(html).toMatch(/<p data-enter[^>]*>It has already happened/)
  expect(html).toMatch(/<p data-enter[^>]*>Everything looks fine\./)
})

test('explains the drill with its real files, and with a real test copied from the project', () => {
  for (const file of ['data/contracts.json', 'src/engine/breaker.ts', 'src/engine/guard.ts', 'src/engine/drill.ts', '.codara/verify.json']) {
    expect(existsSync(file)).toBe(true)
    expect(html).toContain(`blob/main/${file}`)
  }
  const [code] = html.match(/<pre.*?<\/pre>/s)!
  expect(code).toContain('every rehearsal passes with the guard')
  expect(code).toContain('without the guard')
  expect(code.match(/expect\(/g)!.length).toBeGreaterThan(1)
})

test('shows what a gap does to an alert, with the figure measured by the engine', () => {
  expect(html).toContain('Why a gap matters: PIOS can miss an alert')
  expect(html).toContain('the number can look normal, and nobody is warned')
  expect(html).toMatch(/type="range"[^>]*value="24"/)
  expect(html).toContain('37%')
  expect(html).toContain('our assumption')
  expect(html).toContain('codarasolutions.com/pios')
})

test('shows the rule of the database and the rules of the model, copied from their files', () => {
  expect(html).toContain('constraint gate_needs_proof check')
  expect(html).toContain('NeverFalselyComplete ==')
  const mistakes = readdirSync('verification').filter((file) => file.includes('_bug_'))
  expect(mistakes.length).toBeGreaterThan(3)
  expect(html.match(/data-mistake=/g)).toHaveLength(mistakes.length)
})

test('lists every engineering concept with its source', () => {
  for (const { url } of Object.values(CONCEPTS)) expect(html).toContain(`href="${url}"`)
  expect(html.match(/data-concept=/g)).toHaveLength(Object.keys(CONCEPTS).length)
})

test('says what is published about PIOS and what is supposed', () => {
  expect(html).toContain('What we know about PIOS, and what we suppose')
  expect(html).toContain('We have not seen the inside of PIOS')
  expect(html).toContain('a second invented client')
})

test('the open part has the name that the soft change looks for', () => {
  const css = readFileSync(new URL('./globals.css', import.meta.url), 'utf8')
  const [, name] = css.match(/::view-transition-old\((\w+)\)/)!
  expect(html).toContain(`view-transition-name:${name}"`)
})

test('shows the mark of the browser tab next to the name', () => {
  const [header] = html.match(/<header.*?<\/header>/s)!
  expect(header).toMatch(/<strong><img[^>]*src="\/icon\.svg"[^>]*\/>Source guard<\/strong>/)
  expect(existsSync(new URL('./icon.svg', import.meta.url))).toBe(true)
})
