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

/** The title and the sentences of a text, without extra spaces. */
export function sentencesOf({ heading, text }: { heading: string; text: string }) {
  const parts = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text.replace(/\s+/g, ' '))
  return [heading, ...Array.from(parts, ({ segment }) => segment.trim()).filter(Boolean)]
}
