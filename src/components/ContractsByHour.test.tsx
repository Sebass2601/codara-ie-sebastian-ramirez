// Uses invented contracts to check that each square stands at its own hour.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { ContractsByHour, groupByHour } from './ContractsByHour'

const contracts = [
  { id: 'c', updated: '2030-02-03T12:05' },
  { id: 'b', updated: '2030-02-03T09:59' },
  { id: 'a', updated: '2030-02-03T09:00' },
]

test('groups contracts by hour and keeps the empty hours between them', () => {
  expect(groupByHour(contracts)).toEqual([
    { hour: 9, ids: ['b', 'a'] },
    { hour: 10, ids: [] },
    { hour: 11, ids: [] },
    { hour: 12, ids: ['c'] },
  ])
})

test('returns no hours when there are no contracts', () => {
  expect(groupByHour([])).toEqual([])
})

test('draws one square for each contract', () => {
  const html = renderToStaticMarkup(<ContractsByHour contracts={contracts} />)
  for (const { id } of contracts) expect(html.split(`data-contract="${id}"`)).toHaveLength(2)
})
