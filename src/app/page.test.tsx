// Checks that the page opens with the story, and is honest about what it is and what it cannot do.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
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

test('says what the guard cannot catch', () => {
  expect(html).toContain('What the guard cannot catch')
  for (const limit of ['A source that nobody connected', 'complete but false', 'without a list', 'between two visits']) {
    expect(html).toContain(limit)
  }
})

test('leaves the drill inside the week at Codara, and not below the story', () => {
  expect(html).not.toMatch(/id="drill"|data-rehearsal=/)
})

test('opens with the background, and lets anyone skip it or go step by step', () => {
  expect(html).toContain('What if our data report is wrong, and nobody knows?')
  expect(html).toContain('Skip to the story')
  const nav = html.match(/<nav.*?<\/nav>/s)![0].replace(/<\/?span>/g, '')
  expect([...nav.matchAll(/>(\d\. [^<]+)</g)].map(([, name]) => name)).toEqual(['1. Real cases', '2. The tool', '3. The story', '4. One week at Codara'])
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

test('goes from the story to the engineering, with nothing between them and no list of concepts', () => {
  expect([...html.matchAll(/<h2 id="(\w+)"/g)].map(([, id]) => id)).toEqual(['engineering', 'limits', 'growth'])
  expect(html).not.toMatch(/Why a gap matters|The names behind each step|data-concept=/)
})

test('shows the rule of the database and the rules of the model, copied from their files', () => {
  expect(html).toContain('constraint gate_needs_proof check')
  expect(html).toContain('NeverFalselyComplete ==')
  const mistakes = readdirSync('verification').filter((file) => file.includes('_bug_'))
  expect(mistakes.length).toBeGreaterThan(3)
  expect(html.match(/data-mistake=/g)).toHaveLength(mistakes.length)
})

test('says how the project can grow, that none of it is built, and what each part starts from', () => {
  const [section] = html.match(/<section[^>]*aria-labelledby="growth".*?<\/section>/s)!
  expect(section.match(/<li/g)).toHaveLength(4)
  expect(section).toContain('None of them is built yet')
  const files = [...section.matchAll(/blob\/main\/([^"]+)"/g)].map(([, file]) => file)
  expect(files).toHaveLength(4)
  for (const file of files) expect(existsSync(file)).toBe(true)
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
