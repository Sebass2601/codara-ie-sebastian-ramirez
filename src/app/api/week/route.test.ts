// Checks the live week with an invented gazette. It must never confuse "nothing published" with "no answer".
import { beforeEach, afterEach, expect, test, vi } from 'vitest'
import { mixedFile } from '../../../engine/gazetteTesting'

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers({ now: new Date('2026-12-30T18:21:00Z') })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

async function get(response: (url: string) => Promise<Response>) {
  const fetched = vi.fn(async (url: string, _options?: unknown) => response(url))
  vi.stubGlobal('fetch', fetched)
  // The console is quiet, because these failures are expected.
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const { GET } = await import('./route')
  return { fetched, ask: async () => (await GET()).json() }
}

test('reads the last seven days from the official address', async () => {
  const { fetched, ask } = await get(async () => new Response(mixedFile))
  const answer = await ask()
  expect(fetched.mock.calls.map(([url]) => String(url).split('/').at(-1))).toEqual(
    ['20261224', '20261225', '20261226', '20261227', '20261228', '20261229', '20261230'],
  )
  expect(answer).toMatchObject({ kind: 'live', readAt: '2026-12-30 19:21', week: { published: 63, lost: 35 } })
})

test('a day without a gazette is not a failure', async () => {
  const { ask } = await get(async (url) => (url.endsWith('27') ? new Response('', { status: 404 }) : new Response(mixedFile)))
  const { week } = await ask()
  expect(week.days[3]).toEqual({ date: '2026-12-27', published: null, lost: 0, lostOnce: 0, lostAfter: 0 })
})

test.each([
  ['fails', async () => new Response('', { status: 500 })],
  ['refuses with a page that looks fine', async () => new Response('<html>Request Rejected</html>')],
  ['says that no day exists', async () => new Response('', { status: 404 })],
  ['does not answer', async () => Promise.reject(new Error('timeout'))],
])('says that there is no answer when the gazette %s', async (_, response) => {
  const { ask } = await get(response)
  expect(await ask()).toEqual({ kind: 'no answer' })
})

test('one missing day is enough to use the saved copy', async () => {
  const { ask } = await get(async (url) => (url.endsWith('28') ? new Response('', { status: 500 }) : new Response(mixedFile)))
  expect(await ask()).toEqual({ kind: 'no answer' })
})

test('asks the gazette once an hour, and sooner after a failure', async () => {
  const good = await get(async () => new Response(mixedFile))
  await Promise.all([good.ask(), good.ask()])
  await good.ask()
  expect(good.fetched).toHaveBeenCalledTimes(7)
  vi.advanceTimersByTime(61 * 60_000)
  await good.ask()
  expect(good.fetched).toHaveBeenCalledTimes(14)

  vi.resetModules()
  const bad = await get(async () => new Response('', { status: 500 }))
  await bad.ask()
  await bad.ask()
  expect(bad.fetched).toHaveBeenCalledTimes(7)
  vi.advanceTimersByTime(6 * 60_000)
  await bad.ask()
  expect(bad.fetched).toHaveBeenCalledTimes(14)
})
