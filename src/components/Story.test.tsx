// Checks how each story opens and ends. An invented client must never look like a real one.
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { contracts, plays } from '../app/plays'
import { savedCopy } from '../app/savedCopy'
import { CONCEPTS } from '../engine/concepts'
import { CLIENT } from './client'
import { TextWithConcept } from './ConceptLink'
import { Difference } from './Difference'
import { QUESTIONS } from './questions'
import { ReportFacts } from './ReportFacts'
import { Route } from './Route'
import { nameOfNext, Story, tell } from './Story'
import type { Moment } from '../engine/story'

const html = () => renderToStaticMarkup(<Story contracts={contracts} plays={plays} onBack={() => {}} onDone={() => {}} />)

test('opens without the guard, with one square for each contract of the client', () => {
  const page = html()
  expect(page.match(/data-published=/g)).toHaveLength(contracts.length)
  expect(page).toContain(`aria-label="${contracts[0].title}"`)
  expect(page).toContain('data-guard="off"')
})

test('never sends the contracts of another client to the page', () => {
  const others = savedCopy.contracts.filter(({ sector }) => sector !== CLIENT.id)
  expect(others.length).toBeGreaterThan(0)
  const sent = JSON.stringify({ contracts, plays })
  for (const { id } of others) expect(sent).not.toContain(`"${id}"`)
})

test('offers the four questions, and no other client', () => {
  for (const { ask } of QUESTIONS) expect(html()).toContain(ask)
  expect(html()).not.toMatch(/client [AB]\b/i)
})

test('shows a real case with its source in every story', () => {
  expect(html()).toContain('This really happened')
  expect(html()).toContain('can silently miss rows')
})

test('introduces the situations and the two views with a header', () => {
  expect(html()).toContain('Situations that can happen')
  expect(html()).toContain('What each one would see in PIOS in this step of: <b>Is anything missing?</b>')
  expect(html()).toContain('What the client sees in the PIOS dashboard')
})

test('every story goes from no guard to guard, and ends with two different results', () => {
  for (const [question, play] of Object.entries(plays)) {
    const { scenes, guardFrom } = tell(question as 'lose-pages', play, contracts)
    expect(scenes.slice(0, guardFrom).every(({ guardState, report }) => guardState === 'off' && report === null)).toBe(true)
    expect(scenes.slice(guardFrom).every(({ guardState }) => guardState !== 'off')).toBe(true)

    const [before, after] = [scenes[guardFrom - 1], scenes.at(-1)!]
    expect(before.result).not.toBe(after.result)
    const end = renderToStaticMarkup(<Difference before={before} after={after} />)
    for (const words of [before.result!, after.result!, before.client!.title, after.client!.title]) {
      expect(end).toContain(words.replaceAll("'", '&#x27;'))
    }
    expect(end).toContain(after.report!.problem)
    expect(end.match(/What the client sees in the PIOS dashboard/g)).toHaveLength(2)
  }
})

test('says that the client is invented on every panel of every story', () => {
  for (const [question, play] of Object.entries(plays)) {
    const { scenes, board } = tell(question as 'lose-pages', play, contracts)
    scenes.forEach((_, index) => expect(renderToStaticMarkup(board(index))).toContain('(invented example)'))
  }
})

test('compares the two decisions with the numbers of the trace', () => {
  const { scenes, guardFrom } = tell('lose-pages', plays['lose-pages']!, contracts)
  expect(scenes[guardFrom - 1].result).toBe('Decides with 30 of 81 contracts')
  expect(scenes.at(-1)!.result).toBe('Decides with 81 of 81 contracts')
})

test('nothing plays by itself: a person moves every story with Back and Next', () => {
  const page = html()
  expect(page).toMatch(/>Back<.*>Next</)
  expect(page).not.toMatch(/>(Play|Pause|Replay)</)
  for (const file of ['Story', 'Background', 'Journey', 'MeetClient', 'Week']) {
    expect(readFileSync(new URL(`./${file}.tsx`, import.meta.url), 'utf8')).not.toMatch(/setTimeout|setInterval/)
  }
})

test('the same button always goes on: to the next step, the next question and then the week', () => {
  const place = { cliff: false, comparing: false, nextQuestion: 'Has it changed?' }
  expect(nameOfNext(place)).toBe('Next')
  expect(nameOfNext({ ...place, cliff: true })).toBe('Turn the guard on')
  expect(nameOfNext({ ...place, comparing: true })).toBe('Next: Has it changed?')
  expect(nameOfNext({ ...place, comparing: true, nextQuestion: undefined })).toBe('Next: One week at Codara')
  // It never stops, and the two results have no other buttons below them.
  const file = readFileSync(new URL('./Story.tsx', import.meta.url), 'utf8')
  expect(file).not.toContain('disabled')
  const { scenes, guardFrom } = tell('lose-pages', plays['lose-pages']!, contracts)
  expect(renderToStaticMarkup(<Difference before={scenes[guardFrom - 1]} after={scenes.at(-1)!} />)).not.toContain('<button')
  expect(file).toContain('<Difference before={scenes[guardFrom - 1]} after={scene} />')
})

test('shows the old and the new date together at the moment when the article changes', () => {
  const { scenes, guardFrom, board } = tell('changed-article', plays['changed-article']!, contracts)
  const [before, moment] = [guardFrom - 2, guardFrom - 1].map((index) => renderToStaticMarkup(board(index)))
  expect(before).not.toMatch(/<del|<ins/)
  expect(moment).toMatch(/<del[^>]*>29 January 2027<\/del>.*<ins[^>]*>15 January 2027<\/ins>/)
  // Only the original shows it. On the screen of the client, nothing looks different.
  expect(moment.slice(moment.indexOf(CLIENT.pios))).not.toMatch(/<del|<ins|<mark/)
  // Then the guard says it with its own marks, one on each text.
  const compared = renderToStaticMarkup(board(guardFrom))
  expect(compared).not.toMatch(/<del|<ins/)
  expect(compared.match(/data-mark="(New|Old)"/g)).toEqual(['data-mark="New"', 'data-mark="Old"'])
  expect(scenes[guardFrom - 1].text).toContain('The owners changed the original source, and now it says 15 January 2027. PIOS still says 29 January 2027')
})

test('keeps the swapped day and month marked until the guard corrects them', () => {
  const { scenes, guardFrom, board } = tell('swapped-dates', plays['swapped-dates']!, contracts)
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
  const page = html()
  expect(page).toMatch(/<h1[^>]*data-enter[^>]*>81 construction/)
  expect(page).toMatch(/<aside[^>]*><div data-enter/)
  expect(page).toMatch(/data-enter[^>]*><b>This really happened\./)
  for (const fault of ['lose-pages', 'swapped-dates', 'changed-article'] as const) {
    const { board, scenes } = tell(fault, plays[fault]!, contracts)
    scenes.forEach((scene, index) => {
      expect(renderToStaticMarkup(board(index))).toContain(`<b>Guard</b><span data-enter="1">${scene.guard}</span>`)
    })
  }
})

test('names the script of the step, and links to its code', () => {
  const { script } = tell('lose-pages', plays['lose-pages']!, contracts).scenes[0].how
  expect(html()).toContain(`blob/main/${script.file}"`)
  expect(html()).toContain(script.does)
})

test('names the engineering concept of the step, and links to its source', () => {
  const { concept } = tell('lose-pages', plays['lose-pages']!, contracts).scenes[0].how
  expect(html()).toContain(concept.name)
  expect(html()).toContain(`href="${concept.url}"`)
})

test('links the crawl budget to its source, in the sentence that names it', () => {
  const linked = (text: string) => renderToStaticMarkup(<TextWithConcept text={text} concept={CONCEPTS.crawlBudget} />)
  for (const fault of ['changed-article', 'deleted-post'] as const) {
    const { scenes, guardFrom } = tell(fault, plays[fault]!, contracts)
    const { text } = scenes[guardFrom]
    expect(linked(text)).toMatch(/Search engines call this a <a href="https:\/\/developers\.google\.com[^>]*>crawl budget<\/a>\.$/)
    expect(linked(text).replace(/<[^>]+>/g, '')).toBe(text)
  }
  expect(linked('Nothing to link.')).toBe('Nothing to link.')
  expect(readFileSync(new URL('./Story.tsx', import.meta.url), 'utf8')).toContain('<TextWithConcept text={scene.text}')
})

test('says where in the pipeline each step happens, and if the gate is open', () => {
  const { scenes, guardFrom } = tell('lose-pages', plays['lose-pages']!, contracts)
  const route = (scene: Moment) => renderToStaticMarkup(<Route scene={scene} />)
  expect(route(scenes[0])).toMatch(/aria-current="step"[^>]*>Source</)
  expect(route(scenes[0])).toContain('No gate')
  expect(route(scenes[guardFrom])).toMatch(/aria-current="step"[^>]*>Gate closed</)
  expect(route(scenes.at(-1)!)).toContain('Gate open')
})

test('gives the team the completeness and the gate of the audit', () => {
  const { scenes } = tell('lose-pages', plays['lose-pages']!, contracts)
  const facts = renderToStaticMarkup(<ReportFacts report={scenes.at(-1)!.report!} />)
  expect(facts).toContain('37%, and 100% after the recovery')
  expect(facts).toMatch(/Gate<\/dt><dd>Open/)
})

test('says if the team has to repair something, or only keep a note', () => {
  const isNote = (question: 'lose-pages') => {
    const { scenes } = tell(question, plays[question]!, contracts)
    return renderToStaticMarkup(<ReportFacts report={scenes.at(-1)!.report!} />).includes('A note, not a repair')
  }
  expect(QUESTIONS.map(({ fault }) => isNote(fault as 'lose-pages'))).toEqual([false, false, true, true])
})
