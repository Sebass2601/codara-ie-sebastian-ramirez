// Checks that the page and the drill read the same small files, one for each shape of the gazette.
import { expect, test } from 'vitest'
import { checkGazette } from './gazetteGuard'
import { readShapes, SHAPE_FILES } from './gazetteShapes'

test('has one file for each shape, with the notices that it holds', () => {
  expect(SHAPE_FILES.map(({ id, ids }) => [id, ids.length])).toEqual([['list', 3], ['notice-alone', 1], ['department-alone', 2]])
  // The guard has its own code, so it can say if the list of notices is true.
  for (const { text, ids } of SHAPE_FILES) expect(checkGazette({ text, saved: ids })).toMatchObject({ published: ids.length, recovered: 0 })
})

test('the page reads those same files', () => {
  expect(readShapes().map(({ name, notices }) => [name, notices])).toEqual(SHAPE_FILES.map(({ name, ids }) => [name, ids.length]))
})
