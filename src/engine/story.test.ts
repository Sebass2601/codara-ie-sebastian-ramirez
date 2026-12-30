// Checks that every scene says only what the trace says.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { run } from './run'
import { inTwoActs, tellStory } from './story'
import { inventedCopy, inventedExamples as examples } from './testing'
import type { Fault, SavedCopy, TraceStep } from './types'

const real = data as SavedCopy

const story = (guardOn: boolean, fault: Fault = 'lose-pages', copy = real) =>
  tellStory(run({ copy, examples, client: 'construction', fault, guardOn }), copy.contracts, 'construction')

test('tells the six scenes of a gap that is found and recovered', () => {
  expect(story(true).map(({ headline }) => headline)).toEqual([
    '81 construction contracts are open to offers.',
    'The reader stops after page 1 of 3.',
    'PIOS shows 30 contracts, and nothing looks wrong.',
    'The guard compares the list with what PIOS saved.',
    'It goes back and brings the 51 missing contracts.',
    'The client gets a calm answer. The team gets a report.',
  ])
})

test('moves the contracts as the trace says', () => {
  const counts = story(true).map(({ saved, late, missing, total }) => [saved.length, late.length, missing.length, total])
  expect(counts).toEqual([
    [0, 0, 0, null],
    [30, 0, 0, null],
    [30, 0, 0, null],
    [30, 0, 51, 81],
    [81, 51, 0, 81],
    [81, 51, 0, 81],
  ])
})

test('does not hint at the problem on the client screen before the guard compares', () => {
  const [, , nothingLooksWrong] = story(true)
  expect(nothingLooksWrong.client).toEqual({ title: 'Public contracts: up to date', text: '30 open contracts for you.' })
  expect(nothingLooksWrong.clientState).toBeNull()
  expect(nothingLooksWrong.report).toBeNull()
})

test('names the largest contract that the client does not know about', () => {
  expect(story(true)[2].text).toContain('51 others, including the largest one, worth €70,702,638 before tax')
})

test('gives the client a calm message and the team the report at the end', () => {
  const last = story(true).at(-1)!
  expect(last.client?.text).toBe('81 open contracts for you. 51 arrived late. Checked up to 28 December 2026 at 20:03.')
  expect(last.clientState).toBe('complete')
  expect(last.report).toMatchObject({ missing: 51, recovered: 51 })
})

test('ends at the third scene without the guard, and nobody receives a report', () => {
  const scenes = story(false)
  expect(scenes).toHaveLength(3)
  expect(scenes[2].headline).toBe('Without the guard, the client decides with 30 of 81.')
  expect(scenes[2].client?.title).toBe('Public contracts: up to date')
  expect(scenes.every(({ report, guardState }) => report === null && guardState === 'off')).toBe(true)
})

test('tells a healthy reading without inventing a problem', () => {
  const scenes = story(true, 'none')
  expect(scenes.map(({ headline }) => headline)).toEqual([
    '81 construction contracts are open to offers.',
    'The reader brings all 3 pages.',
    'PIOS shows 81 contracts.',
    'The guard compares, and nothing is missing.',
  ])
  expect(scenes.at(-1)).toMatchObject({ clientState: 'complete', report: null, guardState: 'solved' })
  expect(story(false, 'none').at(-1)?.headline).toBe('PIOS shows 81 contracts.')
})

test('takes every number from the trace, so another list tells other numbers', () => {
  const scenes = story(true, 'lose-pages', inventedCopy)
  expect(scenes[0].headline).toBe('2 construction contracts are open to offers.')
  expect(scenes[4].headline).toBe('It goes back and brings the missing contract.')
  expect(JSON.stringify(scenes)).not.toMatch(/\b(81|51|30)\b/)
})

test('never sounds solved when the guard could not recover everything', () => {
  const report = { problem: 'p', certainty: 'confirmed' as const, missing: 1, recovered: 0, suggestion: 's' }
  const trace: TraceStep[] = [
    { kind: 'published', ids: ['a', 'b'] },
    { kind: 'read', page: 1, ids: ['a'] },
    { kind: 'stopped', page: 1 },
    { kind: 'compared', published: 2, saved: 1, missing: ['b'] },
    { kind: 'marked', topic: 'Public contracts', state: 'updating' },
    { kind: 'compared', published: 2, saved: 1, missing: ['b'] },
    { kind: 'marked', topic: 'Public contracts', state: 'incomplete' },
    { kind: 'reported', report },
  ]
  const last = tellStory(trace, inventedCopy.contracts, 'construction').at(-1)!
  expect(last.headline).toBe('The client knows that something is missing. The team gets a report.')
  expect(last).toMatchObject({ clientState: 'incomplete', guardState: 'alert', missing: ['b'], report })
  expect(last.client?.text).toContain('there may be more')
})

test('tells the story of client B with its own contracts', () => {
  const trace = run({ copy: real, examples, client: 'software', fault: 'lose-pages', guardOn: true })
  const scenes = tellStory(trace, real.contracts.filter(({ sector }) => sector === 'software'), 'software')
  expect(scenes[0].headline).toBe('20 software and IT contracts are open to offers.')
  expect(scenes[4].headline).toBe('It goes back and brings the 14 missing contracts.')
})

test('joins the two readings, so that the guard comes on where the client was left alone', () => {
  const { scenes, guardFrom } = inTwoActs(story(false), story(true))
  expect(guardFrom).toBe(3)
  expect(scenes.map(({ headline }) => headline)).toEqual([
    ...story(false).map(({ headline }) => headline),
    ...story(true).slice(3).map(({ headline }) => headline),
  ])
})
