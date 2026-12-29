// Checks that the page opens with the story, and is honest about what it is and what it cannot do.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import data from '../../data/contracts.json'
import Page from './page'

const html = renderToStaticMarkup(<Page />)
const construction = data.contracts.filter(({ sector }) => sector === 'construction')

test('says that it is an imitation with invented clients', () => {
  expect(html).toContain('small imitation')
  expect(html).toContain('not the real PIOS')
  expect(html).toContain('clients are invented')
  expect(html).toContain('invented example')
})

test('shows the source of the saved copy', () => {
  expect(html).toContain(data.source.name)
})

test('opens with the first scene, without waiting for anything', () => {
  expect(html).toContain(`<h1>${construction.length} construction contracts are open to offers.</h1>`)
})

test('draws one square in the list for each contract of this client, with its title for screen readers', () => {
  expect(html.match(/data-published=/g)).toHaveLength(construction.length)
  expect(html).toContain(`aria-label="${construction[0].title}"`)
})

test('says what the guard cannot catch', () => {
  expect(html).toContain('What the guard cannot catch')
  for (const limit of ['A source that nobody connected', 'complete but false', 'without a list', 'between two visits']) {
    expect(html).toContain(limit)
  }
})
