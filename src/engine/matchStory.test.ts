// Checks that every scene about the screen says only what the trace says.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { tellMatchStory } from './matchStory'
import { run } from './run'
import { inventedCopy, inventedExamples as examples } from './testing'
import type { ClientId, SavedCopy } from './types'

const real = data as SavedCopy
const story = (guardOn: boolean, client: ClientId = 'construction', copy = real) =>
  tellMatchStory(
    run({ copy, examples, client, fault: 'swapped-dates', guardOn }),
    copy.contracts.filter(({ sector }) => sector === client),
  )

test('tells the six scenes of a wrong fact that repeats', () => {
  expect(story(true).map(({ headline }) => headline)).toEqual([
    'The source says 11 February 2027.',
    'PIOS shows 2 November 2027.',
    'Every contract is there, and nothing looks wrong.',
    'The guard checks every fact that the client sees.',
    'The 12 mistakes are all the same.',
    'The client sees the right dates. Codara gets the pattern.',
  ])
})

test('ends at the third scene without the guard, with the damage and without a report', () => {
  const scenes = story(false)
  expect(scenes).toHaveLength(3)
  expect(scenes[2].headline).toBe('Without the guard, the client plans for a date 264 days too late.')
  expect(scenes[2].client?.title).toBe('Public contracts: up to date')
  expect(scenes.every(({ report, guardState }) => report === null && guardState === 'off')).toBe(true)
})

test('shows the real date on one side, and what the client sees on the other', () => {
  const sides = story(true).map(({ example }) => [example.source.slice(0, 10), example.shown?.slice(0, 10) ?? null])
  expect(sides).toEqual([
    ['2027-02-11', null],
    ['2027-02-11', '2027-11-02'],
    ['2027-02-11', '2027-11-02'],
    ['2027-02-11', '2027-11-02'],
    ['2027-02-11', '2027-11-02'],
    ['2027-02-11', '2027-02-11'],
  ])
})

test('separates the wrong ones only after the guard has compared', () => {
  expect(story(true).map(({ wrong, pattern, corrected }) => [wrong.length, pattern?.count ?? null, corrected.length])).toEqual([
    [0, null, 0],
    [0, null, 0],
    [0, null, 0],
    [12, null, 0],
    [12, 12, 0],
    [0, 12, 12],
  ])
})

test('ends with the pattern in the report, and tells the client what changed', () => {
  const last = story(true).at(-1)!
  expect(last.report?.pattern).toContain('all 12: day and month swapped')
  expect(last.client).toEqual({
    title: 'Public contracts: corrected',
    text: '12 contracts had a wrong fact. Now they show what the source says.',
  })
})

test('tells the story of client B with its own contracts', () => {
  const scenes = story(true, 'software')
  expect(scenes[0].headline).toBe('The source says 4 January 2027.')
  expect(scenes[4].headline).toBe('The 4 mistakes are all the same.')
})

test('takes every number from the trace, so another list tells other numbers', () => {
  const scenes = story(true, 'construction', inventedCopy)
  expect(scenes.length).toBeGreaterThan(3)
  const words = scenes.map(({ headline, text, guard, client, report }) => [headline, text, guard, client, report])
  expect(JSON.stringify(words)).not.toMatch(/\b(81|12|264)\b/)
})

test('explains every scene with its own short note, and admits what the demo does not know', () => {
  for (const scenes of [story(true), story(false)]) {
    const notes = scenes.map(({ how }) => how.text)
    expect(new Set(notes).size).toBe(scenes.length)
    for (const note of notes) expect(note.length).toBeLessThanOrEqual(200)
  }
  expect(JSON.stringify(story(true))).toContain('We do not know if PIOS has this problem')
  for (const { how } of story(false)) expect(`${how.title} ${how.text}`).not.toMatch(/guard/i)
})
