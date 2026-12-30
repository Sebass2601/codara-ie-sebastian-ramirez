// Reads and writes text, dates and amounts the same way everywhere. It must not change the hour that the source gave.

/** A date such as "28 December 2026". The file already holds Madrid time, so it is read and shown as UTC. */
export const day = (date: string) =>
  new Date(date.slice(0, 10)).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

/** A date with its hour, such as "28 December 2026 at 20:13". */
export const dayAndHour = (date: string) => `${day(date)} at ${date.slice(11, 16)}`

/** An amount in euros, without cents. */
export const euros = (amount: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)

/** A share from 0 to 1 as a percentage. It rounds down, so that something incomplete never looks like 100%. */
export const percent = (share: number) => `${Math.floor(Number((share * 100).toFixed(6)))}%`

/** The title and the sentences of a text, without extra spaces. */
export function sentencesOf({ heading, text }: { heading: string; text: string }) {
  const parts = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text.replace(/\s+/g, ' '))
  return [heading, ...Array.from(parts, ({ segment }) => segment.trim()).filter(Boolean)]
}

/** A large amount in short, such as "€163 million". */
export const inMillions = (amount: number) => `€${Math.round(amount / 1_000_000)} million`

const DATE = /\d{1,2} [A-Z][a-z]+ \d{4}/g

/** The words that two sentences do not share, old and new. If they are part of a date, it returns the whole date. */
export function wordsThatDiffer(before: string, after: string): [string, string] {
  const [old, now] = [before.split(' '), after.split(' ')]
  const shortest = Math.min(old.length, now.length)
  let start = 0
  while (start < shortest && old[start] === now[start]) start++
  let end = 0
  while (end < shortest - start && old.at(-1 - end) === now.at(-1 - end)) end++

  // A date is easier to understand complete than as a loose number.
  const dates = [before, after].map((sentence) => sentence.match(DATE) ?? [])
  const place = dates[0].findIndex((date, index) => dates[1][index] !== undefined && date !== dates[1][index])
  const words: [string, string] = [old.slice(start, old.length - end).join(' '), now.slice(start, now.length - end).join(' ')]
  if (place === -1) return words
  const [oldDate, newDate] = [dates[0][place], dates[1][place]]
  return oldDate.includes(words[0]) && newDate.includes(words[1]) ? [oldDate, newDate] : words
}
