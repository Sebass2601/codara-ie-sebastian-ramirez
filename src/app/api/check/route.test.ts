// Checks the live address with an invented gazette. It must never confuse "nothing published" with "no answer".
import { afterEach, expect, test, vi } from 'vitest'
import { mixedFile } from '../../../engine/gazetteTesting'
import { POST } from './route'

const post = (body: string) => POST(new Request('http://localhost/api/check', { method: 'POST', body }))
const answer = (response: () => Promise<Response>) => {
  const fetched = vi.fn(response)
  vi.stubGlobal('fetch', fetched)
  return fetched
}
afterEach(() => vi.unstubAllGlobals())

test('reads the chosen day from the official address, and checks it', async () => {
  const fetched = answer(async () => new Response(mixedFile))
  const result = await (await post('{"date":"2026-12-29"}')).json()
  expect(String(fetched.mock.calls[0].at(0))).toBe('https://www.boe.es/datosabiertos/api/boe/sumario/20261229')
  expect(result).toMatchObject({ kind: 'checked', date: '2026-12-29', check: { published: 9, saved: 4, recovered: 5 } })
  expect(Date.parse(result.readAt)).not.toBeNaN()
})

test('says that there is no issue only when the gazette says so', async () => {
  answer(async () => new Response('<code>404</code>', { status: 404 }))
  expect(await (await post('{"date":"2026-12-27"}')).json()).toEqual({ kind: 'no issue', date: '2026-12-27' })
})

test.each([
  ['fails', async () => new Response('', { status: 500 })],
  ['refuses with a page that looks fine', async () => new Response('<html>Request Rejected</html>')],
  ['answers with something else', async () => new Response('null')],
  ['does not answer', async () => Promise.reject(new Error('timeout'))],
])('says that it could not read when the gazette %s', async (_, response) => {
  answer(response)
  const result = await post('{"date":"2026-12-29"}')
  expect(result.status).toBe(200)
  expect(await result.json()).toEqual({ kind: 'no answer', date: '2026-12-29' })
})

test.each(['{"date":"2026-02-31"}', '{"date":"20261229"}', '{"date":"../../x"}', '{"date":1}', '{"date":"2026-12-29","url":"x"}', 'null', 'hello'])(
  'refuses %s and asks nobody',
  async (body) => {
    const fetched = answer(async () => new Response(mixedFile))
    expect((await post(body)).status).toBe(400)
    expect(fetched).not.toHaveBeenCalled()
  },
)
