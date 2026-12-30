// A simple reader of the official gazette, with a common mistake and with its two corrections. It must not check whether something is missing.

type Part = Record<string, unknown>

// The mistake: the gazette sends a part alone when there is only one, and this treats it as "nothing here".
const onlyLists = (value: unknown) => (Array.isArray(value) ? value : []) as Part[]

// The first correction: a part alone is a list with one element.
const listOrOne = (value: unknown) => (Array.isArray(value) ? value : value ? [value] : []) as Part[]

// The second one: a department that comes alone keeps its notices one level deeper, inside "texto".
const sameLevel = (department: Part) => department
const insideText = (department: Part) => (department.texto ?? department) as Part

/** The ids of the notices that the simple reader finds in one issue. */
export const readGazette = (text: string) => idsIn(text, onlyLists, sameLevel)

/** The same reader after the first correction. */
export const readGazetteOnceCorrected = (text: string) => idsIn(text, listOrOne, sameLevel)

/** The same reader after the two corrections. */
export const readGazetteCorrected = (text: string) => idsIn(text, listOrOne, insideText)

function idsIn(text: string, list: (value: unknown) => Part[], open: (department: Part) => Part): string[] {
  const ids: unknown[] = []
  for (const issue of list(JSON.parse(text)?.data?.sumario?.diario)) {
    for (const section of list(issue.seccion)) {
      for (const department of list(section.departamento).map(open)) {
        // Some notices hang from the department, and others from a heading inside it.
        for (const group of [department, ...list(department.epigrafe)]) {
          ids.push(...list(group.item).map(({ identificador }) => identificador))
        }
      }
    }
  }
  return ids.filter((id) => typeof id === 'string')
}
