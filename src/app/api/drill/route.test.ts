// Checks that the drill can be run from the page, and that anything unknown is refused.
import { expect, test } from 'vitest'
import { POST } from './route'

const post = (body: string) => POST(new Request('http://localhost/api/drill', { method: 'POST', body }))

test('returns every rehearsal, with the guard on or off', async () => {
  const on = await (await post('{"guardOn":true}')).json()
  const off = await (await post('{"guardOn":false}')).json()
  expect(on.results.filter(({ passed }: { passed: boolean }) => passed)).toHaveLength(8)
  expect(off.results.filter(({ passed }: { passed: boolean }) => passed)).toHaveLength(1)
})

test('returns only the rehearsals, because the campaign runs in the terminal', async () => {
  expect(Object.keys(await (await post('{"guardOn":true}')).json())).toEqual(['results'])
})

test.each(['{"guardOn":"yes"}', '{}', '{"guardOn":true,"copy":{}}', 'null', '[]', 'hello'])('refuses %s', async (body) => {
  expect((await post(body)).status).toBe(400)
})
