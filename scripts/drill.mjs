// Runs the drill in the terminal, and ends with an error if a rehearsal fails. With --guard-off, it shows what happens without the guard.
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The engine imports './types', without the ending. Node needs './types.ts'.
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith('.')) return next(name, context)
    return { ...next(`${name}.ts`, context), format: 'module-typescript' }
  },
})
const { runDrill } = await import('../src/engine/drill')

const read = (name) => readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')
const guardOn = !process.argv.includes('--guard-off')
const results = runDrill({
  copy: JSON.parse(read('contracts')),
  examples: JSON.parse(read('examples')),
  gazette: read('gazette'),
  guardOn,
})

for (const { passed, breaks, said, checks } of results) {
  console.log(`\n${passed ? 'Passed' : 'FAILED'}  ${breaks}\n        ${said}`)
  for (const { passed, what, expected, got } of checks) console.log(`        ${passed ? 'ok' : 'NO'}  ${what}: expected ${expected}, got ${got}`)
}

const passed = results.filter((result) => result.passed).length
console.log(`\n${passed} of ${results.length} passed, with the guard ${guardOn ? 'on' : 'off'}.`)
if (passed < results.length) process.exitCode = 1
