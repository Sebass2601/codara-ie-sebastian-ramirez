// Checks that the picture of the gap draws what the engine calculates, and that each side says something true.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { ALERT_FROM, PIOS_EXAMPLE } from '../engine/signal'
import { GapImpact } from './GapImpact'

const { published, usual } = PIOS_EXAMPLE
const html = (measured: number) => renderToStaticMarkup(<GapImpact measured={measured} />)
const squares = (page: string, shape: string) => page.match(new RegExp(`data-shape="${shape}"`, 'g'))?.length ?? 0

test('draws one square for each published item, and the lost ones are hollow', () => {
  const page = html(30 / 81)
  expect(squares(page, 'fine')).toBe(24)
  expect(squares(page, 'missing')).toBe(published - 24)
  expect(page).toMatch(/type="range"[^>]*value="24"/)
})

test('with a large gap, nobody is warned without the guard, and the guard does not trust the count', () => {
  const page = html(30 / 81)
  expect(page).toContain('No alert')
  expect(page).toContain('Wait, something is missing')
  expect(page).toContain(`${published - 24} items are missing`)
})

test('from the limit, the alert goes out on both sides', () => {
  const page = html((usual * ALERT_FROM) / published)
  expect(page.match(/The alert goes out/g)).toHaveLength(2)
  expect(page).not.toContain('No alert')
})

test('says that nothing is missing only when everything arrived', () => {
  expect(html(1)).toContain('Nothing is missing')
  expect(html(0.99)).not.toContain('Nothing is missing')
})
