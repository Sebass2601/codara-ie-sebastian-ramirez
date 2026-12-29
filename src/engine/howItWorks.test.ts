// Checks the short technical notes: every scene has one, and none of them promises what the demo does not do.
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { tellDocumentStory } from './documentStory'
import { run } from './run'
import { tellStory } from './story'
import { inventedCopy, inventedExamples as examples } from './testing'
import type { Fault, SavedCopy } from './types'

const real = data as SavedCopy

const contracts = (guardOn: boolean, fault: Fault = 'lose-pages', copy = real) =>
  tellStory(run({ copy, examples, client: 'construction', fault, guardOn }), copy.contracts, 'construction')

const text = (fault: Fault, guardOn: boolean) =>
  tellDocumentStory(run({ copy: real, examples, client: 'construction', fault, guardOn }))

const stories = [true, false].flatMap((guardOn) => [
  contracts(guardOn),
  contracts(guardOn, 'none'),
  text('changed-article', guardOn),
  text('deleted-post', guardOn),
])

test('explains every scene with its own short note', () => {
  for (const scenes of stories) {
    const notes = scenes.map(({ how }) => how.text)
    expect(new Set(notes).size).toBe(scenes.length)
    // Longer notes would push the panel out of a laptop screen.
    for (const note of notes) expect(note.length).toBeLessThanOrEqual(200)
  }
})

test('says when the guard checks each kind of source', () => {
  expect(contracts(true)[3].how.text).toContain('after every reading')
  for (const fault of ['changed-article', 'deleted-post'] as const) {
    const { how } = text(fault, true)[2]
    expect(how.title).toBe('When the guard goes back')
    expect(how.text).toContain('once a day')
  }
})

test('says that a schedule and a web code belong to a real PIOS, because the demo has neither', () => {
  expect(text('changed-article', true)[2].how.text).toContain('In a real PIOS')
  expect(text('deleted-post', true)[3].how.text).toMatch(/404.*In a real PIOS/)
})

test('takes the numbers of its notes from the trace', () => {
  expect(contracts(true)[3].how.text).toContain('81 published, 30 saved')
  expect(contracts(true, 'lose-pages', inventedCopy)[3].how.text).toContain('2 published, 1 saved')
})

test('ends by saying what the team can do with the report', () => {
  for (const scenes of [contracts(true), text('changed-article', true), text('deleted-post', true)]) {
    const last = scenes.at(-1)!
    expect(last.how.title).toBe('What the team does with it')
    expect(last.how.text).toContain('every client')
  }
})

test('does not describe the work of the guard when it is off', () => {
  for (const scenes of [contracts(false), text('changed-article', false), text('deleted-post', false)]) {
    for (const { how } of scenes) expect(`${how.title} ${how.text}`).not.toMatch(/guard/i)
  }
})
