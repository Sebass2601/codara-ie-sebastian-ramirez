// Runs the audit inside a real PostgreSQL, and checks that it gives the same answer as the engine. It needs no server and no internet.
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, expect, test } from 'vitest'
import data from '../data/contracts.json'
import { breakSource, loseContracts, losePages } from '../src/engine/breaker'
import { checkReading } from '../src/engine/guard'
import { openList, readNew } from '../src/engine/reader'
import { pick } from '../src/engine/story'
import { CLIENTS, type ClientId, type SavedCopy, type Source } from '../src/engine/types'
import { auditReading, migrate, statement } from './ledger'

const copy = data as SavedCopy
const original = openList(copy)
const window = { after: copy.bookmark.updated, upTo: copy.pages[0].newest }
const db = new PGlite()

beforeAll(() => migrate(db), 60_000)
beforeEach(() => db.exec('truncate source cascade'))

const read = (source: Source, client: ClientId) => readNew(source, window.after, client).flatMap(({ contracts }) => contracts)

/** The same damaged reading, audited by the engine and by PostgreSQL. */
async function both(broken: Source, client: ClientId = 'construction') {
  const saved = read(broken, client)
  const trace = checkReading({ source: original, bookmark: window.after, startedAt: window.upTo, client, saved })
  const inPostgres = await auditReading(db, { window, landed: saved, manifest: read(original, client) })
  return { engine: pick(trace, 'audited')[0].audit, inPostgres }
}

const count = async (table: string) => Number((await db.query<{ n: string }>(`select count(*) as n from ${table}`)).rows[0].n)
const bookmark = async () => (await db.query<{ watermark: string }>(statement('read_checkpoint'))).rows[0].watermark

test('PostgreSQL and the engine write the same audit for every damaged list', async () => {
  const damaged: Source[] = [
    original,
    breakSource(original, 'lose-pages'),
    breakSource(original, 'empty-answer'),
    breakSource(original, 'repeated-page'),
    losePages(original, [2]),
    losePages(original, [1, 3]),
    loseContracts(original, [copy.contracts[0].id]),
  ]
  for (const client of CLIENTS) {
    for (const source of damaged) {
      await db.exec('truncate source cascade')
      const { engine, inPostgres } = await both(source, client)
      expect(inPostgres.audit).toEqual(engine)
    }
  }
})

test('finds the 51 missing contracts, brings them back once, and moves the bookmark', async () => {
  const { inPostgres } = await both(breakSource(original, 'lose-pages'))
  expect(inPostgres.missing).toHaveLength(51)
  expect(await count('note')).toBe(81)
  expect(await bookmark()).toBe(window.upTo)
})

test('is idempotent: the same recovery twice changes nothing', async () => {
  await both(breakSource(original, 'lose-pages'))
  const [{ id }] = (await db.query<{ id: string }>('select max(id) as id from reading')).rows
  await db.query(statement('backfill'), [id, [1, 2, 3]])
  expect(await count('note')).toBe(81)
})

test('keeps the gate closed, and the bookmark in its place, when a page cannot be recovered', async () => {
  const landed = read(breakSource(original, 'lose-pages'), 'construction')
  const { audit } = await auditReading(db, { window, landed, manifest: read(original, 'construction'), answers: [2] })
  expect(audit).toMatchObject({ arrived: 30, recovered: 22, gate: 'closed' })
  expect(await bookmark()).toBe(window.after)
})

test('gives no completeness when the source was not read back to the bookmark', async () => {
  const saved = read(original, 'construction')
  const { audit } = await auditReading(db, { window, landed: saved, manifest: saved, reachedBookmark: false })
  expect(audit).toMatchObject({ published: null, completeness: null, gate: 'closed' })
  expect(await bookmark()).toBe(window.after)
})

test('PostgreSQL itself refuses to open the gate without proof', async () => {
  await both(breakSource(original, 'lose-pages'))
  await expect(db.query("update audit set recovered = 50, gate = 'open'")).rejects.toThrow('gate_needs_proof')
  await expect(db.query("update audit set repeated = 1, gate = 'open'")).rejects.toThrow('gate_needs_proof')
  await expect(db.query("update audit set published = null, gate = 'open'")).rejects.toThrow('gate_needs_proof')
})

test('an older version never replaces a newer one', async () => {
  const [one] = read(original, 'construction')
  const older = { ...one, updated: '2026-12-28T11:00', title: 'Old title' }
  await auditReading(db, { window, landed: [one], manifest: [one] })
  await auditReading(db, { window, landed: [older], manifest: [older] })
  const { rows } = await db.query<{ title: string }>("select body->>'title' as title from note")
  expect(rows).toEqual([{ title: one.title }])
})

test('every note can be followed back to the reading that brought it', async () => {
  await both(breakSource(original, 'lose-pages'))
  const { rows } = await db.query(statement('trace_note'), [read(original, 'construction').at(-1)!.id])
  expect(rows).toEqual([expect.objectContaining({ page: 3, how: 'recovered by the guard' })])
})
