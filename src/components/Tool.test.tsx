// Checks that the tool is introduced for the two sides that use it, and as a proposal.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { Tool } from './Tool'

const html = renderToStaticMarkup(<Tool onBack={() => {}} onDone={() => {}} />)

test('says what the tool does, for each client and for the team', () => {
  expect(html).toContain('<h1')
  expect(html).toContain('For the team that builds it')
  expect(html).toContain('The team corrects the problem. A drill repeats the same failure')
  expect(html).toMatch(/>Back<.*>Next</)
})

test('says that PIOS is what improves, because the mistake was in its reader', () => {
  expect(html).toContain('Improve PIOS')
  expect(html).toContain('The better PIOS goes to every client.')
  expect(html).not.toMatch(/(better|improve the) guard/i)
})

test('says that it is a proposal, and not something that PIOS has today', () => {
  expect(html).toContain('This is a proposal')
})

test('shows where the guard would sit in PIOS, from the sources to the client', () => {
  const names = [...html.matchAll(/data-part="([^"]+)"/g)].map(([, name]) => name)
  expect(names).toEqual(['Sources', 'Reading jobs', 'Saved notes', 'Audit gate', 'Intelligence Engine', 'The client'])
  expect(html).toContain('walks the source on its own')
})

test('separates what Codara has published from what this project supposes', () => {
  expect(html.match(/data-basis="published"/g)).toHaveLength(4)
  expect(html.match(/data-basis="supposed"/g)).toHaveLength(1)
  expect(html.match(/data-basis="added"/g)).toHaveLength(1)
  for (const words of ['Codara says so', 'We suppose it', 'We add it']) expect(html).toContain(words)
})
