import { expect, test } from 'vitest'
import { CLIENTS } from '../engine/types'
import { contracts, firstTraces } from './firstRuns'

test('each client opens with a run over its own contracts, and no others', () => {
  for (const client of CLIENTS) {
    const own = contracts[client].map(({ id }) => id).sort()
    const published = firstTraces[client].find((step) => step.kind === 'published')
    expect(own).not.toHaveLength(0)
    expect(published?.kind === 'published' && [...published.ids].sort()).toEqual(own)
  }
})
