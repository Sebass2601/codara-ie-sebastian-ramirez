// Checks the last part of the page: what really runs, how it would fit in PIOS, the limits and the next steps.
import { existsSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { Engineering, SLIDES } from './Engineering'

const slides = SLIDES.map((_, index) => renderToStaticMarkup(<Engineering start={index} onBack={() => {}} onRestart={() => {}} />))
const [runs, fits, limits, growth] = slides

test('has four slides, one subject in each, and the same buttons as the other parts', () => {
  const titles = slides.map((slide) => slide.match(/<h1[^>]*tabindex="-1"[^>]*>([^<]+)</)![1])
  expect(titles).toEqual(['The engineering behind it', 'How it would fit in the real PIOS', 'What the guard cannot catch', 'How it can grow'])
  slides.forEach((slide, index) => {
    expect(slide.match(/aria-label="Step \d of 4"/g)).toHaveLength(4)
    expect(slide).toMatch(new RegExp(`aria-label="Step ${index + 1} of 4" aria-current="step"`))
    expect(slide).toMatch(index === 3 ? />Back<.*>Start again</ : />Back<.*>Next</)
  })
  // Each subject is only in its own slide.
  expect(slides.map((slide) => /data-fits=/.test(slide))).toEqual([false, true, false, false])
  expect(readFileSync('src/components/Engineering.tsx', 'utf8')).not.toMatch(/setTimeout|setInterval/)
})

test('says what really runs behind the page, with the file of each step and the raw answer of the server', () => {
  expect(runs).toContain('What really runs')
  expect(runs.match(/data-runs=/g)).toHaveLength(4)
  expect(runs).toContain('href="/api/week"')
  const files = [...runs.matchAll(/blob\/main\/([^"]+)"/g)].map(([, file]) => file)
  expect(files).toEqual(expect.arrayContaining(['src/app/gazette.ts', 'src/engine/gazetteReader.ts', 'src/engine/gazetteGuard.ts', 'src/engine/week.ts']))
  for (const file of files) expect(existsSync(file)).toBe(true)
})

test('gives three ways to check it: see the data, read the code and run it', () => {
  const [list] = runs.match(/<ul[^>]*data-check.*?<\/ul>/s)!
  expect([...list.matchAll(/<b>([^<]+)<\/b>/g)].map(([, name]) => name)).toEqual(['See the data:', 'Read the code:', 'Run it:'])
  expect(list).toContain('href="/api/week"')
  expect(list).toContain('blob/main/src/engine/guard.ts"')
  expect(list).toContain('the section “The story” follows the same process as “One week at Codara”')
  expect(list).toContain('href="https://github.com/Sebass2601/codara-ie-sebastian-ramirez"')
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
  for (const [, name] of list.matchAll(/npm (?:run )?(\w+)</g)) expect(scripts).toHaveProperty(name)
})

test('compares this page with the real PIOS, and says what is only a proposal', () => {
  expect(fits).toContain('How it would fit in the real PIOS')
  expect(fits.match(/data-fits=/g)).toHaveLength(4)
  expect(fits).toContain('We have not seen the inside of PIOS')
  expect(fits).toContain('We suppose')
  expect(fits).toContain('Only the tests run them')
})

test('does not show as working something that does not run on the page', () => {
  expect(slides.join()).not.toMatch(/TLA|NeverFalselyComplete|constraint gate|database enforces/)
})

test('says what the guard cannot catch', () => {
  expect(limits).toContain('What the guard cannot catch')
  for (const limit of ['A source that nobody connected', 'complete but false', 'without a list', 'between two visits']) {
    expect(limits).toContain(limit)
  }
})

test('says how the project can grow, that none of it is built, and what each part starts from', () => {
  expect(growth.match(/It starts from/g)).toHaveLength(4)
  expect(growth).toContain('None of them is built yet')
  const files = [...growth.matchAll(/blob\/main\/([^"]+)"/g)].map(([, file]) => file)
  expect(files).toHaveLength(4)
  for (const file of files) expect(existsSync(file)).toBe(true)
})
