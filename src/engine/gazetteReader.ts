// A simple reader of the official gazette, with a common mistake. It must not check whether something is missing.

type Part = Record<string, unknown>

// The mistake: the gazette sends a part alone when there is only one, and this treats it as "nothing here".
const list = (value: unknown) => (Array.isArray(value) ? (value as Part[]) : [])

/** The ids of the notices that the simple reader finds in one issue. */
export function readGazette(text: string): string[] {
  const ids: unknown[] = []
  for (const issue of list(JSON.parse(text)?.data?.sumario?.diario)) {
    for (const section of list(issue.seccion)) {
      for (const department of list(section.departamento)) {
        // Some notices hang from the department, and others from a heading inside it.
        for (const group of [department, ...list(department.epigrafe)]) {
          ids.push(...list(group.item).map(({ identificador }) => identificador))
        }
      }
    }
  }
  return ids.filter((id) => typeof id === 'string')
}
