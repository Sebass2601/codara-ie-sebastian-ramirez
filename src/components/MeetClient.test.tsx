// Checks how the client is presented before its story. It must say that the client is invented, and not reveal the failure.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { contracts } from '../app/plays'
import { savedCopy } from '../app/savedCopy'
import { MeetClient } from './MeetClient'

const html = renderToStaticMarkup(<MeetClient contracts={contracts} written={savedCopy.source.listWrittenAt} onBack={() => {}} onDone={() => {}} />)

test('presents the client, its goal and the task of PIOS', () => {
  for (const title of ['The client', 'Its goal', 'The task of PIOS']) expect(html).toContain(title)
  expect(html).toContain('invented example')
})

test('shows one square for each open contract, and they travel to the story', () => {
  expect(html.match(/data-fly/g)).toHaveLength(contracts.length)
  expect(html).toContain(`${contracts.length} public works`)
})

test('does not say yet that something will go wrong', () => {
  expect(html).not.toMatch(/missing|lost|guard|wrong/i)
})

test('every square is a button with the title of its real contract', () => {
  const escaped = (text: string) => renderToStaticMarkup(<i title={text} />).match(/title="([^"]*)"/)![1]
  const labels = [...html.matchAll(/<button[^>]*data-fly[^>]*aria-label="([^"]*)"/g)].map(([, label]) => label)
  expect(labels).toEqual(contracts.map(({ title }) => escaped(title)))
  // One stop for the Tab key, and not 81.
  expect(html.match(/tabindex="0"[^>]*data-fly|data-fly[^>]*tabindex="0"/g)).toHaveLength(1)
  expect(html).toContain('to see the real contract behind it')
})
