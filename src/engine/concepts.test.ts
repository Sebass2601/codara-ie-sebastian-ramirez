// Checks the engineering concepts: each one has a plain meaning and a public source, and each one is used.
import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CONCEPTS } from './concepts'

const all = Object.values(CONCEPTS)

test('explains every concept in short plain words, with its source', () => {
  for (const { means, here, source, url } of all) {
    expect(means.length).toBeLessThanOrEqual(130)
    expect(here.length).toBeLessThanOrEqual(130)
    expect(source).not.toBe('')
    expect(url).toMatch(/^https:\/\//)
  }
  expect(new Set(all.map(({ name }) => name)).size).toBe(all.length)
})

test('names no concept that the project does not use', () => {
  const files = ['src/engine', 'src/components'].flatMap((folder) =>
    readdirSync(folder)
      .filter((file) => /\.tsx?$/.test(file) && !/test|concepts/.test(file))
      .map((file) => readFileSync(`${folder}/${file}`, 'utf8')),
  )
  for (const id of Object.keys(CONCEPTS)) expect(files.some((code) => code.includes(`CONCEPTS.${id}`)), id).toBe(true)
})
