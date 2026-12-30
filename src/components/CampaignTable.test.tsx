// Checks that the table shows only the numbers it receives.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { CampaignTable } from './CampaignTable'

test('adds up the faults, and shows the false alarms next to them', () => {
  const faults = [
    { id: 'one', breaks: 'Break one', injected: 7, found: 5, solved: 4 },
    { id: 'two', breaks: 'Break two', injected: 3, found: 3, solved: 3 },
  ]
  const html = renderToStaticMarkup(<CampaignTable campaign={{ faults, healthy: { runs: 11, falseAlarms: 2 } }} />)
  expect(html).toContain('8 of 10 found')
  expect(html).toMatch(/Break one<\/th><td>7<\/td><td>5<\/td><td>4</)
  expect(html).toMatch(/11 healthy readings<\/th><td[^>]*>2</)
})
