// Small invented files, one for each shape of the gazette, read by the real readers. It must not write any result by hand.
import { readGazette, readGazetteCorrected, readGazetteOnceCorrected } from './gazetteReader'

/** One shape, how many notices it has, and how many each version of the reader saves. */
export type ShapeRead = { name: string; notices: number; saved: { mistake: number; first: number; second: number } }

const notice = (number: number) => ({ identificador: `BOE-A-2030-${number}` })

const SHAPES = [
  { name: 'Several notices, in a list', notices: 3, departamento: [{ item: [notice(1), notice(2), notice(3)] }] },
  { name: 'One notice, alone', notices: 1, departamento: [{ item: notice(4) }] },
  { name: 'One department, alone', notices: 2, departamento: { texto: { item: [notice(5), notice(6)] } } },
]

/** What each version of the reader saves from each shape. */
export const readShapes = (): ShapeRead[] =>
  SHAPES.map(({ name, notices, departamento }) => {
    const text = JSON.stringify({ data: { sumario: { diario: [{ seccion: [{ departamento }] }] } } })
    return {
      name,
      notices,
      saved: {
        mistake: readGazette(text).length,
        first: readGazetteOnceCorrected(text).length,
        second: readGazetteCorrected(text).length,
      },
    }
  })
