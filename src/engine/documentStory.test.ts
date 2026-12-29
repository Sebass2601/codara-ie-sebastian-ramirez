// Checks the two short stories: the text that changes and the text that disappears.
import { expect, test } from 'vitest'
import { tellDocumentStory } from './documentStory'
import { run } from './run'
import { inventedCopy, inventedExamples as examples } from './testing'
import type { Document, Fault, TraceStep } from './types'

const story = (fault: Fault, guardOn: boolean) =>
  tellDocumentStory(run({ copy: inventedCopy, examples, client: 'construction', fault, guardOn }))

test('tells how a change is found', () => {
  const scenes = story('changed-article', true)
  expect(scenes.map(({ headline }) => headline)).toEqual([
    'An article is online.',
    'PIOS saves a copy of the article.',
    'The original changes, and nothing looks wrong in PIOS.',
    'The guard reads the original again and compares.',
    'The client sees both texts. The team gets a report.',
  ])
  expect(scenes.map(({ saved, original }) => [saved?.text ?? null, original?.text ?? null])).toEqual([
    [null, 'One. Two.'],
    ['One. Two.', 'One. Two.'],
    ['One. Two.', 'One. Three.'],
    ['One. Two.', 'One. Three.'],
    ['One. Two.', 'One. Three.'],
  ])
})

test('marks the changed sentences only after the guard has compared', () => {
  const scenes = story('changed-article', true)
  expect(scenes.slice(0, 3).every(({ before, after }) => before.length + after.length === 0)).toBe(true)
  expect(scenes[3]).toMatchObject({ before: ['Two.'], after: ['Three.'], guard: '1 sentence changed' })
  expect(scenes[2].client?.title).toBe('News: up to date')
  expect(scenes[4].client?.title).toBe('News: the original changed')
})

test('tells how a deleted post is found, and keeps the copy', () => {
  const scenes = story('deleted-post', true)
  expect(scenes.map(({ headline }) => headline)).toEqual([
    'A post is online.',
    'PIOS saves a copy of the post.',
    'The original disappears, and nothing looks wrong in PIOS.',
    'The guard looks for the original, and it does not exist.',
    'The client knows that the post is gone. The team gets a report.',
  ])
  expect(scenes[4]).toMatchObject({ saved: { text: 'Four.' }, original: null, clientState: 'no longer online' })
  expect(scenes[4].client?.title).toBe('Social media: no longer online')
})

test('ends at the third scene without the guard, and nobody receives a report', () => {
  const changed = story('changed-article', false)
  const gone = story('deleted-post', false)
  expect(changed.at(-1)?.headline).toBe('Without the guard, the client decides with the old text.')
  expect(gone.at(-1)?.headline).toBe('Without the guard, the client trusts a post that is gone.')
  for (const scenes of [changed, gone]) {
    expect(scenes).toHaveLength(3)
    expect(scenes.every(({ report, guardState }) => report === null && guardState === 'off')).toBe(true)
  }
})

test('does not say that a text is gone when the source did not answer', () => {
  const saved: Document = { kind: 'post', topic: 'Social media', heading: 'Author', text: 'Four.', label: 'invented example' }
  const report = { problem: 'p', certainty: 'suspected' as const, suggestion: 's' }
  const trace: TraceStep[] = [
    { kind: 'visited', saved, original: saved },
    { kind: 'marked', topic: 'Social media', state: 'updating' },
    { kind: 'reported', report },
  ]
  const last = tellDocumentStory(trace).at(-1)!
  expect(last.headline).toBe('The source does not answer, so the guard cannot be sure.')
  expect(last).toMatchObject({ clientState: 'updating', guardState: 'alert', report })
})
