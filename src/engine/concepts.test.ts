// Checks the engineering concepts: each one has a public source, and each one is used.
import { readFileSync, readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { CONCEPTS } from './concepts'

const all = Object.values(CONCEPTS)

test('gives every concept one name and its public source', () => {
  for (const { source, url } of all) {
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
