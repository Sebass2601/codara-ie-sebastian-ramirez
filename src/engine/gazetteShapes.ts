// Small invented files, one for each shape of the gazette. The page and the drill read the same ones. It must not write any result by hand.
import { readGazette, readGazetteCorrected, readGazetteOnceCorrected } from './gazetteReader'

export type ShapeId = 'list' | 'notice-alone' | 'department-alone'

/** One shape as a whole file, and the ids of the notices that it holds. */
export type ShapeFile = { id: ShapeId; name: string; ids: string[]; text: string }

/** One shape, how many notices it has, and how many each version of the reader saves. */
export type ShapeRead = { name: string; notices: number; saved: { mistake: number; first: number; second: number } }

type Notice = { identificador: string }
type Shape = { id: ShapeId; name: string; ids: string[]; departamento: (notices: Notice[]) => unknown }

const SHAPES: Shape[] = [
  {
    id: 'list',
    name: 'Several notices, in a list',
    ids: ['BOE-A-2030-1', 'BOE-A-2030-2', 'BOE-A-2030-3'],
    departamento: (notices) => [{ item: notices }],
  },
  {
    id: 'notice-alone',
    name: 'One notice, alone',
    ids: ['BOE-A-2030-4'],
    departamento: ([notice]) => [{ item: notice }],
  },
  {
    id: 'department-alone',
    name: 'One department, alone',
    ids: ['BOE-A-2030-5', 'BOE-A-2030-6'],
    departamento: (notices) => ({ texto: { item: notices } }),
  },
]

/** One file for each shape, written as the gazette writes it. */
export const SHAPE_FILES: ShapeFile[] = SHAPES.map(({ id, name, ids, departamento }) => {
  const seccion = [{ departamento: departamento(ids.map((identificador) => ({ identificador }))) }]
  return { id, name, ids, text: JSON.stringify({ data: { sumario: { diario: [{ seccion }] } } }) }
})

/** What each version of the reader saves from each shape. */
export const readShapes = (): ShapeRead[] =>
  SHAPE_FILES.map(({ name, ids, text }) => ({
    name,
    notices: ids.length,
    saved: {
      mistake: readGazette(text).length,
      first: readGazetteOnceCorrected(text).length,
      second: readGazetteCorrected(text).length,
    },
  }))
