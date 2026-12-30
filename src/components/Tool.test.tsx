// Checks that the tool is introduced for the two sides that use it, and as a proposal.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { Tool } from './Tool'

const html = renderToStaticMarkup(<Tool onBack={() => {}} onDone={() => {}} />)

test('says what the tool does, for each client and for the team', () => {
  expect(html).toContain('<h1')
  expect(html).toContain('For each client')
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
