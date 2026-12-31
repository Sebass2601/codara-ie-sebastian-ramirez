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

const engineering = html.match(/<section[^>]*aria-labelledby="engineering".*?<\/section>/s)![0]

test('says what really runs behind the page, with the file of each step and the raw answer of the server', () => {
  expect(engineering).toContain('What really runs')
  expect(engineering.match(/data-runs=/g)).toHaveLength(4)
  expect(engineering).toContain('href="/api/week"')
  const files = [...engineering.matchAll(/blob\/main\/([^"]+)"/g)].map(([, file]) => file)
  expect(files).toEqual(expect.arrayContaining(['src/app/gazette.ts', 'src/engine/gazetteReader.ts', 'src/engine/gazetteGuard.ts', 'src/engine/week.ts']))
  for (const file of files) expect(existsSync(file)).toBe(true)
})

test('gives three ways to check it: see the data, read the code and run it', () => {
  const [list] = engineering.match(/<ul[^>]*data-check.*?<\/ul>/s)!
  expect([...list.matchAll(/<b>([^<]+)<\/b>/g)].map(([, name]) => name)).toEqual(['See the data:', 'Read the code:', 'Run it:'])
  expect(list).toContain('href="/api/week"')
  expect(list).toContain('blob/main/src/engine/guard.ts"')
  expect(list).toContain('href="https://github.com/Sebass2601/codara-ie-sebastian-ramirez"')
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
  for (const [, name] of list.matchAll(/npm (?:run )?(\w+)</g)) expect(scripts).toHaveProperty(name)
})

test('compares this page with the real PIOS, and says what is only a proposal', () => {
  expect(engineering).toContain('How it would fit in the real PIOS')
  expect(engineering.match(/data-fits=/g)).toHaveLength(4)
  expect(engineering).toContain('We have not seen the inside of PIOS')
  expect(engineering).toContain('We suppose')
  expect(engineering).toContain('Only the tests run them')
})

test('does not show as working something that does not run on the page', () => {
  expect(engineering).not.toMatch(/TLA|NeverFalselyComplete|constraint gate|database enforces/)
})

test('says how the project can grow, that none of it is built, and what each part starts from', () => {
  const [section] = html.match(/<section[^>]*aria-labelledby="growth".*?<\/section>/s)!
  expect(section.match(/<li/g)).toHaveLength(4)
  expect(section).toContain('None of them is built yet')
  const files = [...section.matchAll(/blob\/main\/([^"]+)"/g)].map(([, file]) => file)
  expect(files).toHaveLength(4)
  for (const file of files) expect(existsSync(file)).toBe(true)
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
