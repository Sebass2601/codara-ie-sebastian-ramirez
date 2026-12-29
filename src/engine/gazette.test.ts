// Checks one issue of the official gazette. The file is invented, so no test needs internet.
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { checkGazette } from './gazetteGuard'
import { readGazette } from './gazetteReader'
import { fileWith, listsFile, mixedFile, notice } from './gazetteTesting'

const check = (text: string) => checkGazette({ text, saved: readGazette(text) })

test('the simple reader keeps only what arrives inside lists, without an error', () => {
  expect(readGazette(mixedFile)).toEqual(['BOE-A-2030-1', 'BOE-A-2030-2', 'BOE-A-2030-3', 'BOE-A-2030-4'])
})

test('the guard finds every notice, whatever its shape', () => {
  const result = check(mixedFile)
  expect(result).toMatchObject({ published: 9, saved: 4, recovered: 5, state: 'complete' })
  expect(result.sections.map(({ code, published, missing }) => [code, published, missing.length])).toEqual([
    ['1', 3, 3],
    ['5A', 3, 1],
    ['4', 1, 1],
    ['3', 2, 0],
  ])
})

test('gives the title and the official link of each missing notice', () => {
  expect(check(mixedFile).sections[1].missing).toEqual([
    { id: 'BOE-A-2030-8', title: 'Notice 8', url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2030-8' },
  ])
})

test('tells the team what was lost and what the lost ones have in common', () => {
  const { report } = check(mixedFile)
  expect(report).toMatchObject({ certainty: 'confirmed', missing: 5, recovered: 5 })
  expect(report?.problem).toBe('5 of 9 notices did not arrive. Each one was in a part of the file with a single element, not a list.')
  expect(report?.suggestion).toContain('a single element')
})

test('does not blame the shape when something else was lost', () => {
  const { report } = checkGazette({ text: listsFile, saved: ['BOE-A-2030-1'] })
  expect(report?.problem).toBe('1 of 2 notices did not arrive.')
  expect(report?.suggestion).toContain('Check why')
})

test('stays silent when everything arrived', () => {
  expect(check(listsFile)).toMatchObject({ published: 2, saved: 2, recovered: 0, state: 'complete', report: null })
})

test('never says complete when the file links to a notice that it could not read', () => {
  const { identificador: _, ...withoutId } = notice(2)
  const text = fileWith([{ codigo: '3', nombre: 'III', departamento: [{ nombre: 'F', item: [notice(1), withoutId] }] }])
  const result = check(text)
  expect(result).toMatchObject({ published: 2, saved: 1, recovered: 0, state: 'incomplete' })
  expect(result.report?.problem).toContain('1 of 2 notices did not arrive.')
  expect(result.report?.problem).toContain('1 could not be read')
})

test('an empty file is suspicious, it is not a quiet day', () => {
  const result = check(fileWith([]))
  expect(result).toMatchObject({ published: 0, state: 'incomplete' })
  expect(result.report).toMatchObject({ certainty: 'suspected' })
})

test('the guard does not use the reader that it checks', () => {
  expect(readFileSync(new URL('./gazetteGuard.ts', import.meta.url), 'utf8')).not.toMatch(/gazetteReader/)
})
