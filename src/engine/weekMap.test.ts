// Checks the map of the week: every state and every moving square must come from the numbers of the week.
import { expect, test } from 'vitest'
import { savedWeek } from '../app/week'
import { readShapes } from './gazetteShapes'
import { arrivesAt, mapOf } from './weekMap'

const { week } = savedWeek
const issues = week.days.filter(({ published }) => published !== null).length

test('says nothing about the week before somebody reads it', () => {
  const map = mapOf('ask', week)
  expect(map.trips).toEqual([])
  expect(JSON.stringify(map)).not.toMatch(/1,292|1,061|231/)
})

test('the reader asks, receives and delivers to every PIOS, in that order', () => {
  const { trips, reader, pios, team } = mapOf('read', week)
  expect(trips.map(({ from, to, turn }) => `${turn} ${from} ${to}`)).toEqual([
    '0 reader gazette', '1 gazette reader', '2 reader pios-1', '2 reader pios-2',
  ])
  expect(trips[0].squares).toBe(week.days.length)
  expect(trips.slice(1).every(({ squares }) => squares === issues)).toBe(true)
  // Nobody has compared yet, so nothing looks wrong.
  expect([reader, pios, team].join(' ')).not.toMatch(/missing|lost/)
  expect(pios).toContain('1,061')
})

test('one square travels for each report', () => {
  const { trips, team } = mapOf('reports', week)
  expect(trips.reduce((sum, { squares }) => sum + squares, 0)).toBe(week.reports.length)
  expect(trips.every(({ to }) => to === 'team')).toBe(true)
  expect(team).toBe('12 reports')
})

test('says how many are missing after each correction', () => {
  expect(mapOf('first', week).pios).toContain('26')
  expect(mapOf('solved', week)).toMatchObject({ pios: 'Complete: 1,292', team: 'Solved' })
  expect(mapOf('solved', { ...week, lostAfter: 3 })).toMatchObject({ pios: '3 still missing', team: 'Not solved yet' })
})

test('tests each correction inside Codara with a copy, and never in the PIOS of a client', () => {
  for (const show of ['first', 'solved'] as const) {
    const { inTest, trips, oneSquare } = mapOf(show, week)
    expect(inTest).toBe(true)
    expect(trips.map(({ from, to }) => `${from} ${to}`)).toEqual(['gazette reader', 'reader test'])
    expect(oneSquare).toContain('No client is touched')
  }
  for (const show of ['ask', 'read', 'reports', 'pattern', 'cause', 'better'] as const) expect(mapOf(show, week).inTest).toBe(false)
})

test('the better reader goes from the team to every PIOS', () => {
  expect(mapOf('better', week).trips.map(({ from, to }) => `${from} ${to}`)).toEqual(['team pios-1', 'team pios-2'])
})

test('a state appears only after its squares have landed', () => {
  const { trips } = mapOf('read', week)
  expect(['gazette', 'reader', 'pios-2', 'team'].map((stop) => arrivesAt(stop, trips))).toEqual([1, 2, 3, 0])
})

test('reads each shape of the gazette with the real readers', () => {
  expect(readShapes().map(({ notices, saved }) => [notices, saved.mistake, saved.first, saved.second])).toEqual([
    [3, 3, 3, 3],
    [1, 0, 1, 1],
    [2, 0, 0, 2],
  ])
})
