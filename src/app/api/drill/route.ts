// Runs the drill and answers with every result. It must refuse anything it does not know.
import { READERS, runDrill, type ReaderVersion } from '../../../engine/drill'
import { examples, gazette, savedCopy } from '../../savedCopy'
import { weekFiles } from '../../week'

type Input = { reader: ReaderVersion; guardOn: boolean }

/** Answers with how each rehearsal ended, in two groups. The campaign runs only in the terminal. */
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null)
  if (!isInput(input)) {
    const error = 'Say which reader to test, and if the guard is on, with true or false.'
    return Response.json({ error }, { status: 400 })
  }
  const reader = READERS[input.reader]
  return Response.json(runDrill({ copy: savedCopy, examples, gazette, week: weekFiles, reader, guardOn: input.guardOn }))
}

function isInput(input: unknown): input is Input {
  if (typeof input !== 'object' || input === null || Object.keys(input).sort().join() !== 'guardOn,reader') return false
  const { reader, guardOn } = input as Record<keyof Input, unknown>
  return typeof reader === 'string' && Object.keys(READERS).includes(reader) && typeof guardOn === 'boolean'
}
