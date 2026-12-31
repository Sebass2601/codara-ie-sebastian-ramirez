// Checks that the page opens with the story, and is honest about what it is and what it cannot do.
import { existsSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import Page from './page'

const html = renderToStaticMarkup(<Page />)

test('says that it is an imitation with invented clients', () => {
  expect(html).toContain('small imitation')
  expect(html).toContain('not the real PIOS')
  expect(html).toContain('the clients are invented')
})

test('shows the source of the saved copy', () => {
  expect(html).toContain(data.source.name)
})

test('leaves the drill inside the week at Codara, and not below the story', () => {
  expect(html).not.toMatch(/id="drill"|data-rehearsal=/)
})

test('opens with the background, and lets anyone skip it or go step by step', () => {
  expect(html).toContain('What if our data report is wrong, and nobody knows?')
  expect(html).toContain('Skip to the story')
  const nav = html.match(/<nav.*?<\/nav>/s)![0].replace(/<\/?span>/g, '')
  expect([...nav.matchAll(/>(\d\. [^<]+)</g)].map(([, name]) => name)).toEqual(['1. Real cases', '2. The tool', '3. The story', '4. One week at Codara', '5. Engineering'])
  expect(html).toMatch(/>Back<.*>Next</)
})

test('ends with the limits and the source, without a live check or a long explanation', () => {
  expect(html).not.toContain('What you are looking at')
  expect(html).not.toMatch(/<details|real source, live/)
  expect(html).not.toContain('without endless work')
})

test('gives a transition to every text of the opening', () => {
  expect(html).toMatch(/<h1[^>]*data-enter[^>]*>What if our data report is wrong/)
  expect(html).toMatch(/<p data-enter[^>]*>It has already happened/)
  expect(html).toMatch(/<p data-enter[^>]*>Everything looks fine\./)
})

test('has nothing below the open part except the source and the honest note', () => {
  const below = html.slice(html.indexOf('</nav>'))
  expect(below).not.toMatch(/The engineering behind it|What the guard cannot catch|How it can grow/)
  expect(html).not.toMatch(/Why a gap matters|The names behind each step|data-concept=/)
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
