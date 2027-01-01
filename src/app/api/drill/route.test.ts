// Checks that the drill can be run from the page, and that anything unknown is refused.
import { expect, test } from 'vitest'
import { POST } from './route'

const post = (body: string) => POST(new Request('http://localhost/api/drill', { method: 'POST', body }))
const passed = (results: { passed: boolean }[]) => results.filter((result) => result.passed).length

async function run(reader: string, guardOn: boolean) {
  const { reader: readers, guard } = await (await post(JSON.stringify({ reader, guardOn }))).json()
  return [passed(readers), readers.length, passed(guard), guard.length]
}

test('returns the group of the reader and the group of the guard', async () => {
  expect(await run('corrected', true)).toEqual([4, 4, 8, 8])
  expect(await run('once-corrected', true)).toEqual([2, 4, 8, 8])
  expect(await run('corrected', false)).toEqual([4, 4, 1, 8])
})

test('returns only the rehearsals, because the campaign runs in the terminal', async () => {
  const answer = await (await post('{"reader":"corrected","guardOn":true}')).json()
  expect(Object.keys(answer)).toEqual(['reader', 'guard'])
})

test('accepts its two fields in any order', async () => {
  expect((await post('{"guardOn":true,"reader":"corrected"}')).status).toBe(200)
})

test.each([
  '{"guardOn":true}',
  '{"reader":"corrected"}',
  '{"reader":"corrected","guardOn":"yes"}',
  '{"reader":"mistake","guardOn":true}',
  '{"reader":"toString","guardOn":true}',
  '{"reader":["corrected"],"guardOn":true}',
  '{"reader":"corrected","guardOn":true,"copy":{}}',
  '{}',
  'null',
  '[]',
  'hello',
])('refuses %s', async (body) => {
  expect((await post(body)).status).toBe(400)
})
