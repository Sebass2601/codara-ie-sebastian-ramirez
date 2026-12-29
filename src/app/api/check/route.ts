// Checks one real issue of the official gazette, live. It must refuse anything that is not a day.
import type { GazetteCheck } from '../../../engine/gazetteGuard'
import { checkGazette } from '../../../engine/gazetteGuard'
import { readGazette } from '../../../engine/gazetteReader'
import { downloadGazette } from '../../gazette'

/** What the screen receives. "No issue" and "no answer" are never the same thing. */
export type GazetteAnswer =
  | { kind: 'checked'; date: string; readAt: string; check: GazetteCheck }
  | { kind: 'no issue'; date: string }
  | { kind: 'no answer'; date: string }

/** Reads the chosen day, once with the simple reader and once with the guard. */
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null)
  if (!isInput(input)) return Response.json({ error: 'Send one day, such as 2026-12-29.' }, { status: 400 })
  return Response.json(await answerFor(input.date))
}

async function answerFor(date: string): Promise<GazetteAnswer> {
  try {
    const text = await downloadGazette(date)
    if (text === null) return { kind: 'no issue', date }
    return { kind: 'checked', date, readAt: new Date().toISOString(), check: checkGazette({ text, saved: readGazette(text) }) }
  } catch (error) {
    // A refusal can look like a good answer. It is not a gazette, so the guard fails on it and it ends here too.
    console.error('The gazette could not be read', error)
    return { kind: 'no answer', date }
  }
}

function isInput(input: unknown): input is { date: string } {
  if (typeof input !== 'object' || input === null || Object.keys(input).join() !== 'date') return false
  const { date } = input as { date: unknown }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  // A day such as 31 February becomes another day, or none.
  const day = new Date(date)
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(date)
}
