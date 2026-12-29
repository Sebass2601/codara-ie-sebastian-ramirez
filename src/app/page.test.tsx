// Checks that the first page is honest about what it is and where its data comes from.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import Page from './page'

const html = renderToStaticMarkup(<Page />)

test('says that it is an imitation with invented clients', () => {
  expect(html).toContain('small imitation')
  expect(html).toContain('not the real PIOS')
  expect(html).toContain('clients are invented')
})

test('shows the source of the saved copy', () => {
  expect(html).toContain(data.source.name)
})

test('draws every contract of the saved copy', () => {
  expect(html.match(/data-contract=/g)).toHaveLength(data.contracts.length)
})
