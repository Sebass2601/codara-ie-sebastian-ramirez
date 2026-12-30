// Runs the drill and answers with every result. It must refuse anything it does not know.
import { runCampaign } from '../../../engine/campaign'
import { runDrill } from '../../../engine/drill'
import { examples, gazette, savedCopy } from '../../savedCopy'

/** Answers with how each rehearsal ended, and with the campaign when the guard is on. */
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null)
  if (!isInput(input)) return Response.json({ error: 'Say if the guard is on, with true or false.' }, { status: 400 })
  const { guardOn } = input
  return Response.json({
    results: runDrill({ copy: savedCopy, examples, gazette, guardOn }),
    campaign: guardOn ? runCampaign({ copy: savedCopy, examples }) : null,
  })
}

function isInput(input: unknown): input is { guardOn: boolean } {
  if (typeof input !== 'object' || input === null || Object.keys(input).join() !== 'guardOn') return false
  return typeof (input as { guardOn: unknown }).guardOn === 'boolean'
}
