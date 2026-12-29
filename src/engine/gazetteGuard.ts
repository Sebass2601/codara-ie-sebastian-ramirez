// Compares one issue of the official gazette with what a reader saved, recovers what is missing and reports.
// It must not know how the reader works, and it must never say "complete" without proof.
import { writeGazetteReport } from './report'
import type { TeamReport, TopicState } from './types'

/** One notice, as a person needs it to check that it is real. */
export type Notice = { id: string; title: string; url: string }

export type SectionCheck = { code: string; name: string; published: number; missing: Notice[] }

/** What the guard found in one issue. */
export type GazetteCheck = {
  published: number
  saved: number
  recovered: number
  state: TopicState
  sections: SectionCheck[]
  report: TeamReport | null
}

// `alone` means that some part around the notice was a single element, and not a list.
type Found = Notice & { alone: boolean }
type Part = Record<string, unknown>

// The issue itself also has an id, with an S. It is not a notice.
const NOTICE_ID = /^BOE-[A-RT-Z]-\d{4}-\d+$/
const LINKED_ID = /\?id=(BOE-[A-RT-Z]-\d{4}-\d+)/g
const PARTS = ['diario', 'seccion', 'departamento', 'epigrafe', 'item']

/** Checks the original text of one issue against the ids that a reader saved. */
export function checkGazette({ text, saved }: { text: string; saved: string[] }): GazetteCheck {
  const { diario } = JSON.parse(text).data.sumario as Part
  const savedIds = new Set(saved)
  const all = new Map<string, Found>()

  const sections = asList(diario).flatMap((issue) =>
    asList(issue.seccion).map((section): SectionCheck => {
      const found = new Map<string, Found>()
      collect(section, !Array.isArray(diario) || !Array.isArray(issue.seccion), found)
      found.forEach((notice, id) => all.set(id, notice))
      return {
        code: String(section.codigo),
        name: String(section.nombre),
        published: new Set([...found.keys(), ...linkedIds(JSON.stringify(section))]).size,
        missing: [...found.values()].filter(({ id }) => !savedIds.has(id)).map(({ id, title, url }) => ({ id, title, url })),
      }
    }),
  )

  // The links are a second count. If they name a notice that was not found, something is still missing.
  const unread = [...linkedIds(text)].filter((id) => !all.has(id)).length
  const missing = [...all.values()].filter(({ id }) => !savedIds.has(id))
  const published = all.size + unread
  // An issue always has notices, so an empty one proves nothing.
  const sure = published > 0 && unread === 0
  const facts = { published, recovered: missing.length, unread, alone: missing.every(({ alone }) => alone) }

  return {
    published,
    saved: all.size - missing.length,
    recovered: missing.length,
    state: sure ? 'complete' : 'incomplete',
    sections,
    report: sure && missing.length === 0 ? null : writeGazetteReport(facts),
  }
}

// Looks inside every part, whatever its shape or name. A new shape must not hide a notice.
function collect(value: unknown, alone: boolean, found: Map<string, Found>) {
  if (typeof value !== 'object' || value === null) return
  if (Array.isArray(value)) return value.forEach((part) => collect(part, alone, found))

  const { identificador: id, titulo } = value as Part
  if (typeof id === 'string' && NOTICE_ID.test(id)) {
    found.set(id, { id, title: String(titulo), url: `https://www.boe.es/diario_boe/txt.php?id=${id}`, alone })
  }
  for (const [name, part] of Object.entries(value)) {
    collect(part, alone || (PARTS.includes(name) && !Array.isArray(part)), found)
  }
}

const linkedIds = (text: string) => new Set(Array.from(text.matchAll(LINKED_ID), ([, id]) => id))

const asList = (value: unknown) => (Array.isArray(value) ? value : value ? [value] : []) as Part[]
