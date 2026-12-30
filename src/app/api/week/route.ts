// Reads the last seven days of the official gazette, live, and checks them. "No answer" is never an empty week.
import { runWeek } from '../../../engine/week'
import { downloadWeek } from '../../gazette'
import { PIOSES, type ReadWeek } from '../../week'

/** What the screen receives. */
export type WeekAnswer = ({ kind: 'live' } & ReadWeek) | { kind: 'no answer' }

const MINUTE_MS = 60_000
// The server remembers one answer, so that many visitors do not mean many visits to the gazette.
let last: { until: number; answer: Promise<WeekAnswer> } | null = null

/** The week until today. */
export async function GET() {
  if (!last || Date.now() > last.until) {
    const asked = { until: Date.now() + 60 * MINUTE_MS, answer: readWeek() }
    last = asked
    if ((await asked.answer).kind === 'no answer') asked.until = Date.now() + 5 * MINUTE_MS
  }
  return Response.json(await last.answer)
}

async function readWeek(): Promise<WeekAnswer> {
  try {
    // Swedish writes a date as 2026-12-30 19:21, which is the shape that the rest of the program uses.
    const readAt = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).slice(0, 16)
    const week = runWeek(await downloadWeek(readAt.slice(0, 10)), PIOSES)
    if (week.published === 0) throw new Error('The gazette has no issue in seven days')
    return { kind: 'live', readAt, week }
  } catch (error) {
    // A refusal can look like a good answer. It is not a gazette, so the guard fails on it and it ends here too.
    console.error('The gazette could not be read', error)
    return { kind: 'no answer' }
  }
}
