// Reads some tests of the drill from their own file, so that the page can show real code. It must not keep a copy of them.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const file = readFileSync(join(process.cwd(), 'src/engine/drill.test.ts'), 'utf8')

/** The code of the tests with these names, as it is written in the project. */
export function codeOfTests(names: string[]) {
  return names
    .map((name) => {
      const start = file.indexOf(`test('${name}'`)
      if (start === -1) throw new Error(`There is no test called "${name}"`)
      return file.slice(start, file.indexOf('\n})', start) + 3)
    })
    .join('\n\n')
}
