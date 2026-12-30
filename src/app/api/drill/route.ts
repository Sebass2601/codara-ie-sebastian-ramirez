// Runs the drill and answers with every result. It must refuse anything it does not know.
import { runDrill } from '../../../engine/drill'
import { examples, gazette, savedCopy } from '../../savedCopy'

/** Answers with how each rehearsal ended. The campaign runs only in the terminal. */
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null)
  if (!isInput(input)) return Response.json({ error: 'Say if the guard is on, with true or false.' }, { status: 400 })
  return Response.json({ results: runDrill({ copy: savedCopy, examples, gazette, guardOn: input.guardOn }) })
}

function isInput(input: unknown): input is { guardOn: boolean } {
  if (typeof input !== 'object' || input === null || Object.keys(input).join() !== 'guardOn') return false
  return typeof (input as { guardOn: unknown }).guardOn === 'boolean'
}
