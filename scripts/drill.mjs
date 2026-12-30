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
const { runCampaign } = await import('../src/engine/campaign')

const read = (name) => readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')
const guardOn = !process.argv.includes('--guard-off')
const [copy, examples] = [JSON.parse(read('contracts')), JSON.parse(read('examples'))]
const results = runDrill({ copy, examples, gazette: read('gazette'), guardOn })

for (const { passed, breaks, said, checks } of results) {
  console.log(`\n${passed ? 'Passed' : 'FAILED'}  ${breaks}\n        ${said}`)
  for (const { passed, what, expected, got } of checks) console.log(`        ${passed ? 'ok' : 'NO'}  ${what}: expected ${expected}, got ${got}`)
}

const passed = results.filter((result) => result.passed).length
console.log(`\n${passed} of ${results.length} passed, with the guard ${guardOn ? 'on' : 'off'}.`)
if (passed < results.length) process.exitCode = 1

if (guardOn) {
  const { faults, healthy } = runCampaign({ copy, examples })
  console.log('\nThe campaign: one fault at a time, in every possible place')
  for (const { breaks, injected, found, solved } of faults) {
    console.log(`        ${breaks}: ${injected} made, ${found} found, ${solved} solved`)
    if (found < injected || solved < injected) process.exitCode = 1
  }
  console.log(`        Healthy runs: ${healthy.runs}, false alarms: ${healthy.falseAlarms}`)
  if (healthy.falseAlarms > 0) process.exitCode = 1
}
