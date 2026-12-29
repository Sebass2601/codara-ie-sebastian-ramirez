// Uses an invented source, so a name or date typed by hand in the component would fail.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { SourceNote } from './SourceNote'

test('shows the name and dates it receives, without changing the hour', () => {
  const html = renderToStaticMarkup(
    <SourceNote source={{ name: 'Invented list', listWrittenAt: '2030-02-03T23:45', copiedAt: '2030-02-04' }} />,
  )
  expect(html).toContain('Invented list')
  expect(html).toContain('3 February 2030 at 23:45, Madrid time')
  expect(html).toContain('4 February 2030')
})
