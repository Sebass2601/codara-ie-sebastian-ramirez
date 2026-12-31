// Checks the week at Codara. The real things and the invented ones must never be confused, and no client is named.
import { existsSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { codeOfTests, readerLines } from '../app/realCode'
import { savedWeek } from '../app/week'
import { REHEARSALS } from '../engine/drill'
import type { Show } from '../engine/weekStory'
import { DrillLab } from './DrillLab'
import { SourceLine, Week, WeekPanel } from './Week'
import { WeekMap } from './WeekMap'

const code = readerLines()
const drill = { rehearsals: REHEARSALS, code: codeOfTests(['every rehearsal passes with the guard']) }
const map = (show: Show, asking = false) =>
  renderToStaticMarkup(<WeekMap show={show} week={savedWeek.week} asking={asking} onAsk={() => {}} />)
const panel = (show: Show) => renderToStaticMarkup(<WeekPanel show={show} week={savedWeek.week} code={code} />)

test('says that the gazette is live only when it is', () => {
  const live = renderToStaticMarkup(<SourceLine kind="live" readAt="2026-12-30 19:21" />)
  expect(live).toContain('The gazette is real and live. The clients are invented.')
  expect(live).toContain('30 December 2026 at 19:21')
  for (const kind of ['waiting', 'copy'] as const) {
    expect(renderToStaticMarkup(<SourceLine kind={kind} readAt="2026-12-30 19:21" />)).not.toContain('real and live')
  }
  const copy = renderToStaticMarkup(<SourceLine kind="copy" readAt="2026-12-30 19:21" />)
  expect(copy).toContain('did not answer in time')
  expect(copy).toContain('30 December 2026 at 19:21')
  expect(copy).toContain('The clients are invented.')
})

test('says who wrote the reader that loses the notices', () => {
  expect(renderToStaticMarkup(<SourceLine kind="live" readAt="2026-12-30 19:21" />)).toContain('The reader is ours')
})

test('shows one report for each PIOS and day, and labels every PIOS as invented', () => {
  const page = panel('reports')
  expect(page.match(/data-report/g)).toHaveLength(savedWeek.week.reports.length)
  expect(page.match(/invented example/g)!.length).toBeGreaterThanOrEqual(savedWeek.week.pioses)
})

test('draws one square for each notice, and fills them only after each correction', () => {
  const { published, lost, lostOnce } = savedWeek.week
  const squares = (show: Show, state: string) => panel(show).match(new RegExp(`data-notice="${state}"`, 'g'))?.length ?? 0
  for (const show of ['reports', 'pattern', 'cause'] as const) {
    expect([squares(show, 'arrived'), squares(show, 'recovered'), squares(show, 'lost')]).toEqual([published - lost, 0, lost])
  }
  expect([squares('first', 'recovered'), squares('first', 'lost')]).toEqual([lost - lostOnce, lostOnce])
  expect([squares('solved', 'recovered'), squares('solved', 'lost')]).toEqual([lost, 0])
})

test('shows the real lines of the reader, before and after each correction', () => {
  const plain = (text: string) => renderToStaticMarkup(<code>{text}</code>).slice(6, -7)
  expect(code.mistake).toContain('Array.isArray')
  expect(panel('cause')).toContain(plain(code.mistake))
  expect(panel('first')).toContain(plain(code.first))
  expect(panel('solved')).toContain(plain(code.second))
})

test('never shows the client of another PIOS', () => {
  for (const show of ['read', 'reports', 'pattern', 'cause', 'first', 'solved', 'better'] as const) {
    expect(panel(show)).not.toMatch(/construction|client [AB]\b/i)
  }
})

test('waits for a person to press the reader, and tells nothing about the week before', () => {
  const page = renderToStaticMarkup(<Week saved={savedWeek} code={code} drill={drill} onBack={() => {}} onDone={() => {}} />)
  expect(page).toMatch(/<button[^>]*data-stop="reader"/)
  expect(page).toContain('Read the gazette')
  expect(page).not.toMatch(/data-notice|1,292|231/)
  // Nothing says when it was read, because nobody has read it.
  expect(page).not.toMatch(/Read on|real and live/)
})

test('shows that the reader is asking, and keeps the map in every scene', () => {
  expect(map('ask', true)).toContain('Asking')
  expect(map('ask', true).match(/data-packet/g)!.length).toBeGreaterThan(0)
  expect(map('ask')).not.toContain('data-packet')
  for (const show of ['first', 'solved'] as const) {
    expect(map(show)).toContain('data-stop="test"')
    expect(map(show)).not.toContain('data-stop="pios-')
    expect(map(show)).toContain('Inside Codara, with a copy of the week')
    expect(map(show)).toMatch(/Test PIOS.*invented example/)
    expect(panel(show)).toContain('lost in the test')
  }
  for (const show of ['read', 'reports', 'pattern', 'cause', 'better'] as const) {
    expect(map(show)).not.toContain('Inside Codara, with a copy')
    for (const stop of ['gazette', 'reader', 'pios-1', 'pios-2', 'team']) expect(map(show)).toContain(`data-stop="${stop}"`)
    expect(map(show).match(/invented example/g)).toHaveLength(savedWeek.week.pioses)
  }
})

test('moves one square for each thing that travels', () => {
  const squares = (show: Show) => map(show).match(/data-packet/g)?.length ?? 0
  expect(squares('reports')).toBe(savedWeek.week.reports.length)
  expect(squares('pattern')).toBe(0)
  expect(squares('better')).toBe(savedWeek.week.pioses)
})

test('after the reading, shows what each PIOS saved and does not say that something is lost', () => {
  const page = panel('read')
  expect(page).toContain('1,061')
  expect(page).toContain('up to date')
  expect(page).not.toMatch(/data-notice="lost"|lost/)
})

test('shows which shapes the reader skips, with the results of the real readers', () => {
  const lanes = (show: Show) => [...panel(show).matchAll(/data-saved="(\d) of (\d)"/g)].map(([, saved, all]) => `${saved}/${all}`)
  expect(lanes('cause')).toEqual(['3/3', '0/1'])
  expect(lanes('first')).toEqual(['3/3', '1/1', '0/2'])
  expect(lanes('solved')).toEqual(['3/3', '1/1', '2/2'])
  expect(panel('cause')).toContain('Invented examples, read by the real reader')
})

test('the drill is a step of the week, with its eight rehearsals, its real files and a real test', () => {
  const page = renderToStaticMarkup(<DrillLab rehearsals={REHEARSALS} code={drill.code} thisWeek="alone" />)
  expect(page.match(/data-rehearsal=/g)).toHaveLength(8)
  expect(page).not.toMatch(/Passed|Failed/)
  expect(page.match(/The failure of this week/g)).toHaveLength(1)
  expect(page).toMatch(/data-rehearsal="alone".*The failure of this week/)
  // Only that one has the outline.
  expect(page.match(/data-this-week/g)).toHaveLength(1)
  expect(page).toMatch(/<li data-rehearsal="alone" data-this-week/)
  for (const file of ['data/contracts.json', 'src/engine/breaker.ts', 'src/engine/guard.ts', 'src/engine/drill.ts', '.codara/verify.json']) {
    expect(existsSync(file)).toBe(true)
    expect(page).toContain(`blob/main/${file}`)
  }
  expect(page).toContain('every rehearsal passes with the guard')
  expect(readFileSync('src/components/Week.tsx', 'utf8')).toContain('<DrillLab')
})

test('the drill calls the eye to its main button until someone runs it', () => {
  const page = renderToStaticMarkup(<DrillLab rehearsals={REHEARSALS} code={drill.code} thisWeek="alone" />)
  expect(page.match(/data-calls="true"/g)).toHaveLength(1)
  expect(page).toMatch(/<button[^>]*data-calls="true"[^>]*>Run the drill</)
  const css = readFileSync('src/components/DrillLab.module.css', 'utf8')
  const calm = css.slice(css.indexOf('prefers-reduced-motion'))
  expect(calm).toMatch(/\[data-calls\]::after[^}]*animation: none/)
})
