// Checks the words that the client and the team read.
import { expect, test } from 'vitest'
import { clientMessage, documentMessage, writeDocumentReport, writeReport } from './report'

test('tells the client, in calm words, how far the topic can be trusted', () => {
  expect(clientMessage({ state: 'complete', saved: 9, late: 0 })).toEqual({
    title: 'Public contracts: complete',
    text: '9 open contracts for you.',
  })
  expect(clientMessage({ state: 'complete', saved: 9, late: 4 }).text).toBe('9 open contracts for you. 4 arrived late.')
  expect(clientMessage({ state: 'updating', saved: 5, late: 0 })).toEqual({
    title: 'Public contracts: updating',
    text: '5 contracts are ready. We are checking the rest.',
  })
  expect(clientMessage({ state: 'incomplete', saved: 5, late: 0 })).toEqual({
    title: 'Public contracts: incomplete',
    text: '5 contracts are ready. We could not check the rest, so there may be more.',
  })
})

test('shows "up to date" when no guard has checked, because PIOS sees no problem', () => {
  expect(clientMessage({ state: null, saved: 5, late: 0 })).toEqual({
    title: 'Public contracts: up to date',
    text: '5 open contracts for you.',
  })
})

test('tells the team what did not arrive, and from which pages', () => {
  expect(writeReport({ missingByPage: new Map([[2, 3], [3, 4]]), recovered: 7, reachedBookmark: true })).toEqual({
    problem: '7 contracts from pages 2 and 3 did not arrive.',
    certainty: 'confirmed',
    missing: 7,
    recovered: 7,
    suggestion: 'Check why the reader missed them. It must bring every page back to the last known update.',
  })
  const one = writeReport({ missingByPage: new Map([[3, 1]]), recovered: 0, reachedBookmark: true })
  expect(one.problem).toBe('1 contract from page 3 did not arrive.')
})

test('says when the original could not be read far enough to be sure', () => {
  expect(writeReport({ missingByPage: new Map(), recovered: 0, reachedBookmark: false })).toEqual({
    problem: 'The original list could not be read back to the last known update.',
    certainty: 'suspected',
    missing: 0,
    recovered: 0,
    suggestion: 'Read the original list again when it answers.',
  })
  const both = writeReport({ missingByPage: new Map([[2, 3]]), recovered: 3, reachedBookmark: false })
  expect(both.certainty).toBe('confirmed')
  expect(both.problem).toBe(
    '3 contracts from page 2 did not arrive. The original list could not be read back to the last known update.',
  )
})

test('tells the client about a changed or deleted text without hiding the saved copy', () => {
  expect(documentMessage({ topic: 'News', kind: 'article', state: null })).toEqual({
    title: 'News: up to date',
    text: 'The saved article is ready for you.',
  })
  expect(documentMessage({ topic: 'News', kind: 'article', state: 'the original changed' })).toEqual({
    title: 'News: the original changed',
    text: 'The new text is next to the one you had. Read it before you decide.',
  })
  expect(documentMessage({ topic: 'Social media', kind: 'post', state: 'no longer online' })).toEqual({
    title: 'Social media: no longer online',
    text: 'The original is gone. We keep the saved copy for you.',
  })
})

test('tells the team what happened to a text, without its content', () => {
  expect(writeDocumentReport({ kind: 'article', finding: 'changed', sentences: 1 }).problem).toBe(
    '1 sentence of a saved article changed after it was read.',
  )
  expect(writeDocumentReport({ kind: 'article', finding: 'changed', sentences: 2 }).problem).toContain('2 sentences')
  expect(writeDocumentReport({ kind: 'post', finding: 'gone', sentences: 0 })).toMatchObject({
    problem: 'A saved post is no longer online.',
    certainty: 'confirmed',
  })
  expect(writeDocumentReport({ kind: 'post', finding: 'no answer', sentences: 0 })).toMatchObject({
    problem: 'The source of a saved post did not answer.',
    certainty: 'suspected',
  })
})

test('says until when the topic was checked, because the source never stops publishing', () => {
  const upTo = '2026-12-28T20:03'
  expect(clientMessage({ state: 'complete', saved: 9, late: 4, upTo }).text).toBe(
    '9 open contracts for you. 4 arrived late. Checked up to 28 December 2026 at 20:03.',
  )
  // Without proof, a time would sound like one.
  expect(clientMessage({ state: 'incomplete', saved: 5, late: 0, upTo }).text).not.toContain('Checked')
  expect(clientMessage({ state: null, saved: 5, late: 0, upTo }).text).not.toContain('Checked')
})

test('a source that changed or disappeared is a note for the team, and a mistake of PIOS is a repair', () => {
  for (const finding of ['changed', 'gone'] as const) {
    const report = writeDocumentReport({ kind: 'article', finding, sentences: 1 })
    expect(report.note).toBe(true)
    expect(report.suggestion).toContain('Nothing to correct in the code')
    // Many together can be a mistake of PIOS, so the team still has to know.
    expect(report.suggestion).toMatch(/If many texts of this source (change|disappear) together, look for a cause/)
  }
  // Without an answer, nobody knows yet if there is something to correct.
  expect(writeDocumentReport({ kind: 'article', finding: 'no answer', sentences: 0 }).note).toBeUndefined()
  const missing = { missingByPage: new Map([[1, 3]]), recovered: 3, reachedBookmark: true, repeated: 0, nothingArrived: false }
  expect(writeReport(missing).note).toBeUndefined()
})
