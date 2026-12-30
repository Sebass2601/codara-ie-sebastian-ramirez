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

test('returns the campaign only with the guard, because without it nobody looks', async () => {
  const on = await (await post('{"guardOn":true}')).json()
  const off = await (await post('{"guardOn":false}')).json()
  expect(on.campaign.faults).toHaveLength(6)
  expect(on.campaign.healthy.falseAlarms).toBe(0)
  expect(off.campaign).toBeNull()
})

test.each(['{"guardOn":"yes"}', '{}', '{"guardOn":true,"copy":{}}', 'null', '[]', 'hello'])('refuses %s', async (body) => {
  expect((await post(body)).status).toBe(400)
})
