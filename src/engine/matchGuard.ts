// Compares what a client sees with what the source says, corrects it, and looks for mistakes that repeat.
// It must not know how the screen was damaged, and it must never say that something matches without having compared it.
import { ask } from './guard'
import { TOPIC, writeScreenReport } from './report'
import { FACTS, MAX_PAGES, type Contract, type Difference, type ShownContract, type Source, type TopicState, type TraceStep } from './types'

// Two equal mistakes can still be chance. With three, the team should look for one cause.
export const PATTERN_FROM = 3

/** Compares every fact on the screen with the source, and returns what happened, in order. */
export function checkScreen({ source, shown }: { source: Source; shown: ShownContract[] }): TraceStep[] {
  const originals = findInSource(source, shown)
  const compared = shown.filter(({ id }) => originals.has(id))
  const differences = compared.flatMap((contract) => differencesOf(contract, originals.get(contract.id)!))
  const pattern = findPattern(differences)
  const wrongIds = [...new Set(differences.map(({ id }) => id))]
  const notCompared = shown.length - compared.length

  const steps: TraceStep[] = [{ kind: 'differs', checked: compared.length, differences }]
  if (pattern) steps.push({ kind: 'pattern', ...pattern })
  // The source is there to be copied, so there is no reason to leave a wrong fact on the screen.
  if (wrongIds.length > 0) steps.push({ kind: 'corrected', ids: wrongIds })

  const state: TopicState = notCompared > 0 ? 'being checked' : wrongIds.length > 0 ? 'corrected' : 'complete'
  steps.push({ kind: 'marked', topic: TOPIC, state })

  // The only silent ending: every contract was compared, and every fact was the same.
  if (state === 'complete') return steps
  const report = writeScreenReport({
    differences,
    notCompared,
    pattern: pattern && { how: pattern.how, count: pattern.ids.length },
  })
  return [...steps, { kind: 'reported', report }]
}

// Reads the source again, page by page, until it has every contract that the client sees.
function findInSource(source: Source, shown: ShownContract[]) {
  const wanted = new Set(shown.map(({ id }) => id))
  const found = new Map<string, Contract>()
  for (let number = 1; number <= MAX_PAGES && found.size < wanted.size; number++) {
    const page = ask(() => source.readPage(number))
    if (!page) break
    for (const contract of page.contracts) if (wanted.has(contract.id)) found.set(contract.id, contract)
  }
  return found
}

function differencesOf(shown: ShownContract, original: Contract): Difference[] {
  return FACTS.filter((fact) => shown[fact] !== original[fact]).map((fact) => ({
    id: shown.id,
    fact,
    source: original[fact],
    shown: shown[fact],
  }))
}

// Puts together the mistakes that are wrong in the same way, and returns the largest group.
function findPattern(differences: Difference[]) {
  const groups = new Map<string, { fact: Difference['fact']; how: string; ids: string[] }>()
  for (const difference of differences) {
    const how = howItIsWrong(difference)
    if (!how) continue
    const key = `${difference.fact}: ${how}`
    const group = groups.get(key) ?? { fact: difference.fact, how, ids: [] }
    group.ids.push(difference.id)
    groups.set(key, group)
  }
  const [largest] = [...groups.values()].sort((a, b) => b.ids.length - a.ids.length)
  return largest?.ids.length >= PATTERN_FROM ? largest : null
}

// Describes what is seen, such as "day and month swapped". Null means that this mistake has no shape that we know.
function howItIsWrong({ source, shown }: Difference) {
  if (typeof source === 'number' && typeof shown === 'number') {
    for (const times of [10, 100, 1000]) {
      if (isAbout(shown, source * times)) return `${times} times too big`
      if (isAbout(shown * times, source)) return `${times} times too small`
    }
    return null
  }
  const [real, seen] = [dateParts(source), dateParts(shown)]
  if (!real || !seen) return null
  const swapped = real.day === seen.month && real.month === seen.day && real.year === seen.year && real.hour === seen.hour
  return swapped ? 'day and month swapped' : null
}

// Decimals are never exact in a computer, so half a cent of difference is the same amount.
const isAbout = (one: number, other: number) => Math.abs(one - other) < 0.005

function dateParts(value: string | number) {
  const [, year, month, day, hour] = String(value).match(/^(\d{4})-(\d\d)-(\d\d)(.*)$/) ?? []
  return year ? { year, month, day, hour } : null
}
