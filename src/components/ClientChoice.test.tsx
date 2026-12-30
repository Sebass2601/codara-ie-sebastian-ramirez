// Checks that each client is presented with its goal and its own real data, and as an invented one.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { contracts, plays } from '../app/plays'
import { ClientChoice } from './ClientChoice'
import { CLIENT } from './clients'

const html = renderToStaticMarkup(<ClientChoice contracts={contracts} plays={plays} onChoose={() => {}} />)

test('shows both clients with their goal, and says that they are invented', () => {
  for (const { name, goal } of Object.values(CLIENT)) {
    expect(html).toContain(name)
    expect(html).toContain(goal)
  }
  expect(html.match(/invented example/g)!.length).toBeGreaterThanOrEqual(2)
})

test('draws one square for each contract, and adds up what they are worth', () => {
  expect(html.match(/data-fly/g)).toHaveLength(contracts.construction.length + contracts.software.length)
  expect(html).toContain('81 real public contracts')
  expect(html).toContain('€163 million')
  expect(html).toContain('€71 million')
  expect(html).toContain('20 real public contracts')
})
