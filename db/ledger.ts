// Runs the audit of one reading inside PostgreSQL. It must not decide anything: every decision is in audit.sql.
import { readFileSync } from 'node:fs'
import type { Audit, Contract } from '../src/engine/types'

/** The part of a PostgreSQL client that this file needs. */
export type Database = {
  exec(sql: string): Promise<unknown>
  query<Row>(sql: string, values?: unknown[]): Promise<{ rows: Row[] }>
}

type Reading = {
  window: Audit['window']
  /** What the reader brought, with its repetitions. */
  landed: Contract[]
  /** What the guard saw in the source, each item once. */
  manifest: Contract[]
  reachedBookmark?: boolean
  /** The pages that answer when the guard asks again. */
  answers?: number[]
}

const file = (name: string) => readFileSync(new URL(`./${name}.sql`, import.meta.url), 'utf8')
const statements = new Map(
  file('audit')
    .split(/^-- name: /m)
    .slice(1)
    .map((part) => [part.slice(0, part.indexOf('\n')), part.slice(part.indexOf('\n'))]),
)

/** One named statement of audit.sql. */
export function statement(name: string) {
  const found = statements.get(name)
  if (!found) throw new Error(`There is no statement called "${name}"`)
  return found
}

/** Creates the tables. */
export const migrate = (db: Database) => db.exec(file('schema'))

/** Loads one reading, finds its gap, recovers it and closes its audit. */
export async function auditReading(db: Database, { window, landed, manifest, reachedBookmark = true, answers }: Reading) {
  await db.query("insert into source (id, name) values ('contracts', 'Public contracts') on conflict do nothing")
  await db.query("insert into checkpoint (source_id, watermark) values ('contracts', $1) on conflict do nothing", [inMadrid(window.after)])
  const { rows: readings } = await db.query<{ id: string }>(
    `insert into reading (source_id, window_after, window_up_to, reached_bookmark) values ('contracts', $1, $2, $3) returning id`,
    [inMadrid(window.after), inMadrid(window.upTo), reachedBookmark],
  )
  const id = readings[0].id

  await insertItems(db, 'landing', id, landed)
  await insertItems(db, 'manifest', id, manifest)
  await db.query(statement('load'), [id])
  const { rows: missing } = await db.query<{ external_id: string; page: number }>(statement('find_gap'), [id])
  await db.query(statement('backfill'), [id, answers ?? missing.map(({ page }) => page)])
  await db.query(statement('close_audit'), [id])

  type Row = Pick<Audit, 'published' | 'arrived' | 'recovered' | 'repeated' | 'gate'>
  const [row] = (await db.query<Row>(statement('read_audit'), [id])).rows
  return { missing: missing.map((item) => item.external_id), audit: { window, ...row, completeness: completenessOf(row) } }
}

// All the items travel as one JSON value, so a reading of any size is one insert.
const insertItems = (db: Database, table: 'landing' | 'manifest', reading: string, items: Contract[]) =>
  db.query(
    `insert into ${table} (reading_id, external_id, page, updated_at, body)
     select $1, item->>'id', (item->>'page')::integer, (item->>'updated')::timestamp at time zone 'Europe/Madrid', item
     from jsonb_array_elements($2::jsonb) as item`,
    [reading, JSON.stringify(items)],
  )

function completenessOf({ published, arrived, recovered }: Pick<Audit, 'published' | 'arrived' | 'recovered'>) {
  if (published === null) return null
  if (published === 0) return { before: 1, after: 1 }
  return { before: arrived / published, after: (arrived + recovered) / published }
}

// The source writes its hours in Madrid time, and the saved copy is of December.
const inMadrid = (date: string) => `${date}:00+01:00`
