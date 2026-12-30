// Downloads issues of the official gazette of Spain. It is the only file that uses the internet.
import type { DayFile } from '../engine/week'

const ADDRESS = 'https://www.boe.es/datosabiertos/api/boe/sumario/'
// The gazette can take several seconds for one day. The screen does not wait this long: it shows the saved copy first.
const PATIENCE_MS = 25_000
const DAY_MS = 86_400_000

/** The files of the last seven days. It fails if one of them cannot be read, because a hole would look like a quiet day. */
export async function downloadWeek(today: string): Promise<DayFile[]> {
  const days = Array.from({ length: 7 }, (_, index) => new Date(Date.parse(today) - (6 - index) * DAY_MS).toISOString().slice(0, 10))
  return Promise.all(days.map(async (date) => ({ date, text: await download(date) })))
}

// Null means that the gazette says that there is no issue on that day.
async function download(date: string): Promise<string | null> {
  const response = await fetch(ADDRESS + date.replaceAll('-', ''), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(PATIENCE_MS),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`The gazette answered ${response.status}`)
  return response.text()
}
