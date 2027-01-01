// Runs the drill in the terminal, and ends with an error if a rehearsal fails.
// --first-correction tests a reader that is not ready. --guard-off shows what happens without the guard.
import { readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The engine imports './types', without the ending. Node needs './types.ts'.
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith('.')) return next(name, context)
    return { ...next(`${name}.ts`, context), format: 'module-typescript' }
  },
})
const { READERS, runDrill } = await import('../src/engine/drill')
const { dayFiles } = await import('../src/engine/week')
const { runCampaign } = await import('../src/engine/campaign')

const read = (name) => readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8')
const firstCorrection = process.argv.includes('--first-correction')
const guardOn = !process.argv.includes('--guard-off')
const [copy, examples] = [JSON.parse(read('contracts')), JSON.parse(read('examples'))]
const results = runDrill({
  copy,
  examples,
  gazette: read('gazette'),
  week: dayFiles(JSON.parse(read('week')).days),
  reader: READERS[firstCorrection ? 'once-corrected' : 'corrected'],
  guardOn,
})

show('The reader, before it goes to any client', results.reader, `with the ${firstCorrection ? 'first correction' : 'corrected reader'}`)
show('The guard, with a copy broken on purpose', results.guard, `with the guard ${guardOn ? 'on' : 'off'}`)

function show(title, group, how) {
  console.log(`\n${title}`)
  for (const { passed, name, said, checks } of group) {
    console.log(`\n${passed ? 'Passed' : 'FAILED'}  ${name}\n        ${said}`)
    for (const { passed, what, expected, got } of checks) console.log(`        ${passed ? 'ok' : 'NO'}  ${what}: expected ${expected}, got ${got}`)
  }
  const passed = group.filter((result) => result.passed).length
  console.log(`\n${passed} of ${group.length} passed, ${how}.`)
  if (passed < group.length) process.exitCode = 1
}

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
