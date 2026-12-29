// Checks that the page opens with the story, and is honest about what it is and what it cannot do.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import Page from './page'

const html = renderToStaticMarkup(<Page />)
const construction = data.contracts.filter(({ sector }) => sector === 'construction')

test('says that it is an imitation with invented clients', () => {
  expect(html).toContain('small imitation')
  expect(html).toContain('not the real PIOS')
  expect(html).toContain('clients are invented')
  expect(html).toContain('invented example')
})

test('shows the source of the saved copy', () => {
  expect(html).toContain(data.source.name)
})

test('opens with the first scene, without waiting for anything', () => {
  expect(html).toContain(`<h1>${construction.length} construction contracts are open to offers.</h1>`)
})

test('draws one square in the list for each contract of this client, with its title for screen readers', () => {
  expect(html.match(/data-published=/g)).toHaveLength(construction.length)
  expect(html).toContain(`aria-label="${construction[0].title}"`)
})

test('says what the guard cannot catch', () => {
  expect(html).toContain('What the guard cannot catch')
  for (const limit of ['A source that nobody connected', 'complete but false', 'without a list', 'between two visits']) {
    expect(html).toContain(limit)
  }
})

test('offers the three questions that the guard asks', () => {
  for (const question of ['Is anything missing?', 'Has it changed?', 'Does it still exist?']) expect(html).toContain(question)
})

test('explains the first scene next to its headline', () => {
  expect(html).toContain('Where the data comes from')
})

test('introduces the questions and the two views with a header', () => {
  expect(html).toContain('Situations that can happen')
  expect(html).toContain('<h2>What each one would see in PIOS</h2>')
})

test('separates the real check from the stories, and says who wrote the simple reader', () => {
  expect(html).toContain('Check a real source now')
  expect(html).toContain('We wrote this simple reader for the demo')
})

test('leads to the real check from the top of the page', () => {
  expect(html).toContain('<a href="#real">Check a real source</a>')
  expect(html).toContain('id="real"')
})

test('lists the seven rehearsals of the drill before anyone runs it, without a result', () => {
  expect(html).toContain('Who checks the guard?')
  expect(html).toContain('7 ways to test the guard')
  expect(html.match(/data-rehearsal=/g)).toHaveLength(7)
  expect(html).not.toMatch(/Passed|Failed/)
})

test('offers both invented clients, and opens with client A', () => {
  expect(html).toMatch(/aria-pressed="true"[^>]*>Client A</)
  expect(html).toMatch(/aria-pressed="false"[^>]*>Client B</)
})

test('never shows the contracts of one client on the screen of the other', () => {
  const software = data.contracts.filter(({ sector }) => sector === 'software')
  expect(software).not.toHaveLength(0)
  for (const { id } of software) expect(html).not.toContain(`data-published="${id}"`)
})
