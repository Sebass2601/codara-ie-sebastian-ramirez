// Checks that the page opens with the story, and is honest about what it is and what it cannot do.
import { existsSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import Page from './page'

const html = renderToStaticMarkup(<Page />)

test('says that it is an imitation with invented clients', () => {
  expect(html).toContain('small imitation')
  expect(html).toContain('not the real PIOS')
  expect(html).toContain('clients are invented')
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
  expect(html).toContain('Skip to the clients')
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
