// Runs the engine once and answers with the trace. It must refuse anything it does not know.
import { run } from '../../../engine/run'
import { CLIENTS, FAULTS, type ClientId, type Fault } from '../../../engine/types'
import { examples, savedCopy } from '../../savedCopy'

type Input = { client: ClientId; fault: Fault; guardOn: boolean }

/** Answers with everything that happened in one reading. */
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null)
  if (!isInput(input)) {
    return Response.json({ error: 'Unknown client, fault or guard setting.' }, { status: 400 })
  }
  return Response.json(run({ ...input, copy: savedCopy, examples }))
}

function isInput(input: unknown): input is Input {
  if (typeof input !== 'object' || input === null) return false
  const { client, fault, guardOn, ...extra } = input as Record<string, unknown>
  return (
    CLIENTS.includes(client as ClientId) &&
    FAULTS.includes(fault as Fault) &&
    typeof guardOn === 'boolean' &&
    Object.keys(extra).length === 0
  )
}
