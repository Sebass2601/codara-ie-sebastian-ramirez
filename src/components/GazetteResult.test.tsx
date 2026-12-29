// Checks what the screen says after a real check. It must never sound calm without proof.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { checkGazette } from '../engine/gazetteGuard'
import { readGazette } from '../engine/gazetteReader'
import { fileWith, listsFile, mixedFile } from '../engine/gazetteTesting'
import { GazetteResult } from './GazetteResult'

const show = (text: string) =>
  renderToStaticMarkup(
    <GazetteResult
      answer={{ kind: 'checked', date: '2026-12-29', readAt: '2026-12-29T22:05:00Z', check: checkGazette({ text, saved: readGazette(text) }) }}
    />,
  )

test('shows the result, one square for each notice and the official links', () => {
  const html = show(mixedFile)
  expect(html).toContain('A simple reader misses 5 of 9 notices.')
  expect(html.match(/data-found="reader"/g)).toHaveLength(4)
  expect(html.match(/data-found="guard"/g)).toHaveLength(5)
  expect(html).toContain('href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2030-8"')
  expect(html).toContain('0 of 3')
  expect(html).toContain('23:05')
})

test('says that nothing is missing only when it is proven', () => {
  expect(show(listsFile)).toContain('Nothing is missing.')
  expect(show(fileWith([]))).not.toContain('Nothing is missing.')
  expect(show(fileWith([]))).toContain('We cannot be sure')
})

test('explains a day without an issue and a gazette that does not answer in different ways', () => {
  const none = renderToStaticMarkup(<GazetteResult answer={{ kind: 'no issue', date: '2026-12-27' }} />)
  const silent = renderToStaticMarkup(<GazetteResult answer={{ kind: 'no answer', date: '2026-12-29' }} />)
  expect(none).toContain('There is no gazette for 27 December 2026.')
  expect(silent).toContain('We could not read the gazette.')
  expect(silent).toContain('does not mean that nothing is missing')
})
