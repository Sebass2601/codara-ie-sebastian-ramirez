// Downloads one issue of the official gazette of Spain. It is the only file that uses the internet.

const ADDRESS = 'https://www.boe.es/datosabiertos/api/boe/sumario/'
const PATIENCE_MS = 20_000

/** The text of the issue of one day. Null means that the gazette says that it does not exist. It fails if it cannot read it. */
export async function downloadGazette(date: string): Promise<string | null> {
  const response = await fetch(ADDRESS + date.replaceAll('-', ''), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(PATIENCE_MS),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`The gazette answered ${response.status}`)
  return response.text()
}
