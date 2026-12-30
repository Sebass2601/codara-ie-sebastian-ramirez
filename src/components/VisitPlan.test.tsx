// Checks that the page explains the plan of visits with the numbers of the engine, and says what is invented.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { CONCEPTS } from '../engine/concepts'
import { PLAN } from '../engine/schedule'
import { VisitPlan } from './VisitPlan'

const html = renderToStaticMarkup(<VisitPlan />)

test('draws every visit of the plan', () => {
  expect(html.match(/data-visit=/g)).toHaveLength(PLAN.length)
})

test('opens after one year, with both amounts of work', () => {
  expect(html).toContain('388,000')
  expect(html).toContain('11,000')
  expect(html).toContain('one every 8 seconds')
})

test('says which numbers are invented, and that the demo has no timer', () => {
  expect(html).toContain('invented number')
  expect(html).toContain('has no timer')
})

test('gives the three rules that complete the plan', () => {
  for (const words of ['Check before use', 'Ask cheaply', 'Say how old it is']) expect(html).toContain(words)
  for (const { url } of [CONCEPTS.crawlBudget, CONCEPTS.conditional]) expect(html).toContain(`href="${url}"`)
})
