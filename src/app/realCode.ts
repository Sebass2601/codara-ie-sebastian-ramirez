// Reads some code from its own files, so that the page can show what really runs. It must not keep a copy of it.
import { readFileSync } from 'node:fs'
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

const readerLine = (name: string) => cut('src/engine/gazetteReader.ts', `const ${name} =`, '\n').trim()

/** The line of the gazette reader with the mistake, and the two that solve it. */
export const readerLines = () => ({
  mistake: readerLine('onlyLists'),
  first: readerLine('listOrOne'),
  second: readerLine('insideText'),
})
