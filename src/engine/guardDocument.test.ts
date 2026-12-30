// Checks that the guard notices a changed or deleted text, and never calls something deleted without proof.
import { expect, test } from 'vitest'
import { checkDocument } from './guard'
import type { Document, DocumentSource } from './types'

const saved: Document = { kind: 'article', topic: 'News', heading: 'Title', text: 'One. Two. Three.', label: 'invented example' }
const answers = (document: Document | null): DocumentSource => ({ open: () => document })
const check = (source: DocumentSource) => checkDocument({ source, saved })
const summary = (source: DocumentSource) =>
  check(source).map((step) => (step.kind === 'marked' ? step.state : step.kind === 'reported' ? step.report.certainty : step.kind))

test('stays silent when the text is the same', () => {
  expect(summary(answers({ ...saved }))).toEqual(['fingerprinted', 'complete'])
})

test('does not call a different use of spaces a change', () => {
  expect(summary(answers({ ...saved, text: 'One.  Two.\nThree. ' }))).toEqual(['fingerprinted', 'complete'])
})

test('shows only the sentences that changed, old and new', () => {
  const steps = check(answers({ ...saved, text: 'One. Four. Three.' }))
  expect(steps[1]).toEqual({ kind: 'changed', before: ['Two.'], after: ['Four.'] })
  expect(summary(answers({ ...saved, text: 'One. Four. Three.' }))).toEqual(['fingerprinted', 'changed', 'the original changed', 'confirmed'])
})

test('notices a sentence that was added, one that was removed, and a new title', () => {
  expect(check(answers({ ...saved, text: 'One. Two. Three. Four.' }))[1]).toEqual({ kind: 'changed', before: [], after: ['Four.'] })
  expect(check(answers({ ...saved, text: 'One. Three.' }))[1]).toEqual({ kind: 'changed', before: ['Two.'], after: [] })
  expect(check(answers({ ...saved, heading: 'New title' }))[1]).toEqual({ kind: 'changed', before: ['Title'], after: ['New title'] })
})

test('notices when the same sentences change their order', () => {
  expect(summary(answers({ ...saved, text: 'Two. One. Three.' }))).toEqual(['fingerprinted', 'changed', 'the original changed', 'confirmed'])
})

test('says that a text is gone when the source says that it does not exist', () => {
  expect(summary(answers(null))).toEqual(['gone', 'no longer online', 'confirmed'])
})

test('only suspects when the source does not answer, and never says that the text is gone', () => {
  const silent: DocumentSource = {
    open() {
      throw new Error('no connection')
    },
  }
  expect(summary(silent)).toEqual(['updating', 'suspected'])
})
