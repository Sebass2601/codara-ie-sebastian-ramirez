// Reads some code from its own files, so that the page can show what really runs. It must not keep a copy of it.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')

// Cuts one part of a file. A part that no longer exists must stop the build, and not leave a hole on the page.
function cut(path: string, from: string, to: string) {
  const file = read(path)
  const start = file.indexOf(from)
  const end = file.indexOf(to, start)
  if (start === -1 || end === -1) throw new Error(`There is no "${from}" in ${path}`)
  return file.slice(start, end + to.length)
}

/** The code of the tests of the drill with these names. */
export const codeOfTests = (names: string[]) =>
  names.map((name) => cut('src/engine/drill.test.ts', `test('${name}'`, '\n})')).join('\n\n')

/** The rule that PostgreSQL applies before it accepts an open gate. */
export const gateRule = () => cut('db/schema.sql', '-- The rule of the whole project', '\n  )').replaceAll('\n  ', '\n')

/** The rules that the model of the guard must never break. */
export const modelRules = () =>
  cut('verification/SourceGuard.tla', '(* "Complete":', '    reported => lost')

/** The mistakes put in the model on purpose, each with the rule that it must break. */
export const plantedMistakes = () =>
  readdirSync(join(process.cwd(), 'verification'))
    .filter((file) => /_bug_.*\.cfg$/.test(file))
    .map((file) => {
      const [expect, what] = read(`verification/${file}`).split('\n')
      return { file: `verification/${file}`, breaks: expect.replace('\\* expect: ', ''), what: what.replace('\\* ', '') }
    })

const readerLine = (name: string) => cut('src/engine/gazetteReader.ts', `const ${name} =`, '\n').trim()

/** The line of the gazette reader with the mistake, and the two that solve it. */
export const readerLines = () => ({
  mistake: readerLine('onlyLists'),
  first: readerLine('listOrOne'),
  second: readerLine('insideText'),
})
