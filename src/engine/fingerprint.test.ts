// Checks the fingerprint of a text, and that the guard uses it before it reads any sentence.
import { expect, test } from 'vitest'
import { fingerprint } from './fingerprint'
import { checkDocument } from './guard'
import { openExamples } from './reader'
import { pick } from './story'
import { inventedExamples } from './testing'

const source = openExamples(inventedExamples)
const saved = source.open('article')!

test('is the SHA-256 of the heading and the text', () => {
  // The same answer as: printf 'Title\nOne. Two.' | sha256sum
  expect(fingerprint(saved)).toBe('cdf19b8d106cf59c0cd8caf8d77be09d0875dee01398000fd048c7b878135248')
})

test('changes when one letter changes', () => {
  expect(fingerprint({ ...saved, text: 'One. two.' })).not.toBe(fingerprint(saved))
})

test('the guard writes both fingerprints, and they are equal only when nothing changed', () => {
  const [same] = pick(checkDocument({ source, saved }), 'fingerprinted')
  expect(same).toEqual({ kind: 'fingerprinted', saved: fingerprint(saved), original: fingerprint(saved) })

  const now = { ...saved, text: 'One. Three.' }
  const [other] = pick(checkDocument({ source: { open: () => now }, saved }), 'fingerprinted')
  expect(other).toEqual({ kind: 'fingerprinted', saved: fingerprint(saved), original: fingerprint(now) })
})
