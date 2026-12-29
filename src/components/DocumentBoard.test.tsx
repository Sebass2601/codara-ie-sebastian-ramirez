// Checks the board of one saved text. An invented text must never look like a real one.
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { tellDocumentStory } from '../engine/documentStory'
import { run } from '../engine/run'
import { inventedCopy, inventedExamples } from '../engine/testing'
import { DocumentBoard } from './DocumentBoard'

const count = (html: string, piece: string) => html.split(piece).length - 1

test.each(['changed-article', 'deleted-post'] as const)('labels every text in every scene of %s', (fault) => {
  for (const guardOn of [true, false]) {
    const trace = run({ copy: inventedCopy, examples: inventedExamples, client: 'construction', fault, guardOn })

    for (const scene of tellDocumentStory(trace)) {
      const html = renderToStaticMarkup(<DocumentBoard client="construction" scene={scene} />)
      const texts = [scene.original, scene.saved].filter((text) => text !== null).length

      expect(count(html, '<article')).toBe(texts)
      expect(count(html, `<span>${inventedExamples.label}</span>`)).toBe(texts)
    }
  }
})
