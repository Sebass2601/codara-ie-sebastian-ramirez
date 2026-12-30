// Checks that the engine can be run from the page, and that anything unknown is refused.
import { expect, test } from 'vitest'
import { POST } from './route'

const post = (body: string) => POST(new Request('http://localhost/api/run', { method: 'POST', body }))
const good = { client: 'construction', fault: 'lose-pages', guardOn: true }

test('returns the trace', async () => {
  const response = await post(JSON.stringify(good))
  expect(response.status).toBe(200)
  const trace = await response.json()
  expect(trace[0]).toMatchObject({ kind: 'published' })
  expect(trace.at(-1)).toMatchObject({ kind: 'reported' })
})

test('runs the changed article and the deleted post too', async () => {
  for (const [fault, kind] of [['changed-article', 'fingerprinted'], ['deleted-post', 'gone']]) {
    const trace = await (await post(JSON.stringify({ ...good, fault }))).json()
    expect(trace[1].kind).toBe(kind)
  }
})

test.each([
  ['an unknown client', JSON.stringify({ ...good, client: 'food' })],
  ['an unknown fault', JSON.stringify({ ...good, fault: 'delete-everything' })],
  ['a guard setting that is not yes or no', JSON.stringify({ ...good, guardOn: 'yes' })],
  ['a name that every object has', JSON.stringify({ ...good, client: 'toString' })],
  ['something extra', JSON.stringify({ ...good, copy: {} })],
  ['nothing', 'null'],
  ['a list', '[]'],
  ['text that is not JSON', 'hello'],
])('refuses %s', async (_, body) => {
  const response = await post(body)
  expect(response.status).toBe(400)
  expect(await response.json()).toEqual({ error: 'Unknown client, fault or guard setting.' })
})
