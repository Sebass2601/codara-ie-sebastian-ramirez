// Checks the short technical notes: every scene has one, and none of them promises what the demo does not do.
import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import { tellDocumentStory } from './documentStory'
import { run } from './run'
import { CONCEPTS } from './concepts'
import { fingerprint } from './fingerprint'
import { HOW_OFTEN } from './howItWorks'
import { tellMatchStory } from './matchStory'
import { inTwoActs, tellStory } from './story'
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
    expect(how.text).toContain(HOW_OFTEN)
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

const match = (guardOn: boolean) =>
  tellMatchStory(run({ copy: real, examples, client: 'construction', fault: 'swapped-dates', guardOn }), real.contracts)

test('names the real file behind every step, and what it does there', () => {
  for (const { how } of [...stories, match(true), match(false)].flat()) {
    expect(existsSync(how.script.file)).toBe(true)
    expect(how.script.does.length).toBeLessThanOrEqual(70)
  }
})

test('names the guard only when the guard is working', () => {
  const files = (scenes: { how: { script: { file: string } } }[]) => scenes.map(({ how }) => how.script.file)
  for (const scenes of [contracts(false), text('changed-article', false), text('deleted-post', false), match(false)]) {
    for (const file of files(scenes)) expect(file).not.toMatch(/guard/i)
  }
  for (const scenes of [contracts(true), text('changed-article', true), text('deleted-post', true)]) {
    expect(files(scenes)).toContain('src/engine/guard.ts')
  }
  expect(files(match(true))).toContain('src/engine/matchGuard.ts')
})

test('says how often the guard looks again, in a step that everybody sees', () => {
  expect(HOW_OFTEN).toBe('In a real PIOS, it would look again after 1 hour, and then wait twice as long each time, for 85 days.')
  for (const fault of ['changed-article', 'deleted-post'] as const) {
    const { scenes, guardFrom } = inTwoActs(text(fault, false), text(fault, true))
    expect(scenes[guardFrom].text).toContain(`${HOW_OFTEN} This keeps clients up to date without overloading the guard. Search engines call this a crawl budget.`)
  }
})

test('names the engineering concept of every step, and the part of the pipeline where it happens', () => {
  for (const scenes of [...stories, match(true), match(false)]) {
    for (const { how } of scenes) expect(Object.values(CONCEPTS)).toContain(how.concept)
  }
  const route = (scenes: { how: { stage: string } }[]) => scenes.map(({ how }) => how.stage).join(' ')
  expect(route(contracts(true))).toBe('source reader client gate gate client')
  expect(route(match(true))).toBe('source reader client gate gate client')
  expect(route(text('changed-article', true))).toBe('source reader source gate client')
  expect(route(text('deleted-post', true))).toBe('source reader source gate client')
  // Without the guard there is no gate.
  expect(route(contracts(false))).toBe('source reader client')
  expect(route(match(false))).toBe('source reader client')
  expect(route(text('changed-article', false))).toBe('source reader source')
})

test('shows the real fingerprints of the two texts', () => {
  const [, , , { saved, original, how }] = text('changed-article', true)
  expect(how.text).toContain(fingerprint(saved!).slice(0, 8))
  expect(how.text).toContain(fingerprint(original!).slice(0, 8))
  expect(how.text).toContain('different')
})

test('says that XML is the format of the source, and not what the client gets', () => {
  expect(contracts(true)[0].how.text).toMatch(/publishes its list in XML.*the client never sees it/)
})
