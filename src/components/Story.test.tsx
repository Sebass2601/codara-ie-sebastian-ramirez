// Checks how each story opens and ends. An invented client must never look like a real one.
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { contracts, plays } from '../app/plays'
import { CLIENTS, type ClientId } from '../engine/types'
import { Difference } from './Difference'
import { Story, tell } from './Story'

const html = (client: ClientId) =>
  renderToStaticMarkup(<Story client={client} contracts={contracts[client]} plays={plays[client]} onOtherClient={() => {}} />)

test('opens without the guard, with one square for each contract of this client', () => {
  for (const client of CLIENTS) {
    const page = html(client)
    expect(page.match(/data-published=/g)).toHaveLength(contracts[client].length)
    expect(page).toContain(`aria-label="${contracts[client][0].title}"`)
    expect(page).toContain('data-guard="off"')
    expect(page).toContain('invented example')
  }
})

test('never shows the contracts of one client on the screen of the other', () => {
  for (const { id } of contracts.software) expect(html('construction')).not.toContain(id)
  for (const { id } of contracts.construction) expect(html('software')).not.toContain(id)
})

test('offers to each client only the questions about what it reads', () => {
  expect(html('construction')).toContain('Does it still exist?')
  expect(html('software')).toContain('Does it match the source?')
  expect(html('software')).not.toContain('Does it still exist?')
})

test('shows a real case with its source in every story', () => {
  expect(html('construction')).toContain('This really happened')
  expect(html('construction')).toContain('can silently miss rows')
})

test('introduces the situations and the two views with a header', () => {
  expect(html('construction')).toContain('Situations that can happen')
  expect(html('construction')).toContain('What each one would see in PIOS')
})

test('every story goes from no guard to guard, and ends with two different results', () => {
  for (const client of CLIENTS) {
    for (const [question, play] of Object.entries(plays[client])) {
      const { scenes, guardFrom } = tell(question as 'lose-pages', play, contracts[client], client)
      expect(scenes.slice(0, guardFrom).every(({ guardState, report }) => guardState === 'off' && report === null)).toBe(true)
      expect(scenes.slice(guardFrom).every(({ guardState }) => guardState !== 'off')).toBe(true)

      const [before, after] = [scenes[guardFrom - 1], scenes.at(-1)!]
      expect(before.result).not.toBe(after.result)
      const end = renderToStaticMarkup(<Difference before={before} after={after} />)
      for (const words of [before.result!, after.result!, before.client!.title, after.client!.title]) {
        expect(end).toContain(words.replaceAll("'", '&#x27;'))
      }
      expect(end).toContain(after.report!.problem)
    }
  }
})

test('says that the client is invented on every panel of every story', () => {
  for (const client of CLIENTS) {
    for (const [question, play] of Object.entries(plays[client])) {
      const { scenes, board } = tell(question as 'lose-pages', play, contracts[client], client)
      scenes.forEach((_, index) => expect(renderToStaticMarkup(board(index))).toContain('(invented example)'))
    }
  }
})

test('compares the two decisions with the numbers of the trace', () => {
  const { scenes, guardFrom } = tell('lose-pages', plays.construction['lose-pages']!, contracts.construction, 'construction')
  expect(scenes[guardFrom - 1].result).toBe('Decides with 30 of 81 contracts')
  expect(scenes.at(-1)!.result).toBe('Decides with 81 of 81 contracts')
})

test('nothing plays by itself: a person moves every story with Back and Next', () => {
  const page = html('construction')
  expect(page).toMatch(/>Back<.*>Next</)
  expect(page).not.toMatch(/>(Play|Pause|Replay)</)
  for (const file of ['Story', 'Background', 'Journey']) {
    expect(readFileSync(new URL(`./${file}.tsx`, import.meta.url), 'utf8')).not.toMatch(/setTimeout|setInterval/)
  }
})

test('shows the old and the new date together at the moment when the article changes', () => {
  const { scenes, guardFrom, board } = tell('changed-article', plays.construction['changed-article']!, contracts.construction, 'construction')
  const [before, moment] = [guardFrom - 2, guardFrom - 1].map((index) => renderToStaticMarkup(board(index)))
  expect(before).not.toMatch(/<del|<ins/)
  expect(moment).toMatch(/<del[^>]*>29 January 2027<\/del>.*<ins[^>]*>15 January 2027<\/ins>/)
  // Only the original shows it. On the screen of the client, nothing looks different.
  expect(moment.slice(moment.indexOf('PIOS of client A'))).not.toMatch(/<del|<ins|<mark/)
  // Then the guard says it with its own marks, one on each text.
  const compared = renderToStaticMarkup(board(guardFrom))
  expect(compared).not.toMatch(/<del|<ins/)
  expect(compared.match(/data-mark="(New|Old)"/g)).toEqual(['data-mark="New"', 'data-mark="Old"'])
  expect(scenes[guardFrom - 1].text).toContain('The original now says 15 January 2027. PIOS still says 29 January 2027')
})

test('keeps the swapped day and month marked until the guard corrects them', () => {
  const { scenes, guardFrom, board } = tell('swapped-dates', plays.construction['swapped-dates']!, contracts.construction, 'construction')
  const moved = scenes.map((_, index) => {
    const [source, screen] = renderToStaticMarkup(board(index)).split('data-side="screen"')
    expect(source).not.toContain('data-moved')
    return [...screen.matchAll(/data-part="(\w+)" data-moved/g)].map(([, part]) => part).join(' ')
  })
  expect(moved).toEqual(['', ...Array(scenes.length - 2).fill('day month'), ''])
  // The orange is for the person who watches the demo. The client gets no warning, and the panel says so.
  const words = 'The client gets no warning.'
  expect(scenes.map((_, index) => renderToStaticMarkup(board(index)).includes(words))).toEqual(
    scenes.map((_, index) => index > 0 && index < guardFrom),
  )
})

test('gives a transition to every text that changes with the step', () => {
  const page = html('construction')
  expect(page).toMatch(/<h1[^>]*data-enter[^>]*>81 construction/)
  expect(page).toMatch(/<aside[^>]*><div data-enter/)
  expect(page).toMatch(/data-enter[^>]*><b>This really happened\./)
  for (const fault of ['lose-pages', 'swapped-dates', 'changed-article'] as const) {
    const { board, scenes } = tell(fault, plays.construction[fault]!, contracts.construction, 'construction')
    scenes.forEach((scene, index) => {
      expect(renderToStaticMarkup(board(index))).toContain(`<b>Guard</b><span data-enter="1">${scene.guard}</span>`)
    })
  }
})

test('names the script of the step, and links to its code', () => {
  for (const client of CLIENTS) {
    const { script } = tell('lose-pages', plays[client]['lose-pages']!, contracts[client], client).scenes[0].how
    expect(html(client)).toContain(`blob/main/${script.file}"`)
    expect(html(client)).toContain(script.does)
  }
})
