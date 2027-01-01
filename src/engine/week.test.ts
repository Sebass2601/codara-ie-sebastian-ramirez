// Checks a week of the gazette, read by several PIOSs. Its numbers must be the ones of the guard.
import { expect, test } from 'vitest'
import { savedWeek, weekFiles } from '../app/week'
import { checkGazette } from './gazetteGuard'
import { readGazetteCorrected, readGazetteOnceCorrected } from './gazetteReader'
import { fileWith, listsFile, mixedFile, notice } from './gazetteTesting'
import { failedFormats, runWeek } from './week'
import { tellWeek } from './weekStory'

const mixed = [
  { date: '2030-01-01', text: mixedFile },
  { date: '2030-01-02', text: null },
  { date: '2030-01-03', text: mixedFile },
]

test('the corrected reader keeps every notice, also the ones that come alone', () => {
  expect(readGazetteCorrected(mixedFile)).toHaveLength(9)
  for (const { text } of weekFiles) {
    if (text === null) continue
    const { published, recovered } = checkGazette({ text, saved: readGazetteCorrected(text) })
    expect([published > 0, recovered]).toEqual([true, 0])
  }
})

test('the first correction is not enough for a department that comes alone', () => {
  const department = { nombre: 'A', texto: { item: [notice(1), notice(2)] } }
  const text = fileWith([{ codigo: '5B', nombre: 'V', departamento: department }])
  expect([readGazetteOnceCorrected(text), readGazetteCorrected(text)].map(({ length }) => length)).toEqual([0, 2])
})

test('each PIOS sends one report for each day with a loss', () => {
  const week = runWeek(mixed, 2)
  expect(week.days).toEqual([
    { date: '2030-01-01', published: 9, lost: 5, lostOnce: 0, lostAfter: 0 },
    { date: '2030-01-02', published: null, lost: 0, lostOnce: 0, lostAfter: 0 },
    { date: '2030-01-03', published: 9, lost: 5, lostOnce: 0, lostAfter: 0 },
  ])
  expect(week.reports).toHaveLength(4)
  expect(week).toMatchObject({ published: 18, lost: 10, lostAfter: 0, pioses: 2 })
})

test('reports with the same failure make one pattern, with how many PIOSs sent it', () => {
  const [pattern, ...others] = runWeek(mixed, 2).patterns
  expect(others).toEqual([])
  expect(pattern).toMatchObject({ reports: 4, pioses: 2, days: 2 })
  expect(pattern.solution).toContain('a single element')
})

test('a different failure is a different pattern, and the largest one goes first', () => {
  const week = runWeek([...mixed, { date: '2030-01-04', text: fileWith([]) }], 2)
  expect(week.patterns.map(({ reports }) => reports)).toEqual([4, 2])
})

test('a quiet week has no report and no pattern', () => {
  expect(runWeek([{ date: '2030-01-01', text: listsFile }], 2)).toMatchObject({ reports: [], patterns: [], lost: 0 })
})

test('names only general laws as examples, because other notices name people', () => {
  const { examples } = runWeek(mixed, 2)
  expect(examples.map(({ id }) => id)).toEqual(['BOE-A-2030-5', 'BOE-A-2030-6', 'BOE-A-2030-7'])
  expect(savedWeek.week.examples).toHaveLength(3)
  for (const { title } of savedWeek.week.examples) expect(title).toMatch(/^(Ley|Orden|Real|Resolución)/)
})

test('the saved week keeps the titles of general laws and no others', () => {
  const titles = weekFiles.flatMap(({ text }) => [...(text ?? '').matchAll(/"titulo":"([^"]*)/g)].map(([, title]) => title))
  expect(titles.length).toBeGreaterThan(5)
  expect(titles.join(' ')).not.toMatch(/ don | doña /i)
})

test('the saved week is one failure, 12 times', () => {
  const { week } = savedWeek
  expect(week).toMatchObject({ published: 1292, lost: 231, lostOnce: 26, lostAfter: 0 })
  expect(week.reports).toHaveLength(12)
  expect(week.patterns).toHaveLength(1)
})

test('tells the week with its own numbers', () => {
  const scenes = tellWeek(savedWeek.week)
  expect(scenes.map(({ show }) => show)).toEqual(['ask', 'read', 'reports', 'pattern', 'cause', 'first', 'solved', 'drill', 'guard', 'better'])
  const words = scenes.map(({ headline, text }) => `${headline} ${text}`)
  expect(words[0]).toContain('One week at Codara')
  // The first two scenes keep the secret: nobody has compared yet.
  expect(`${words[0]} ${words[1]}`).not.toMatch(/231|lost|missing/)
  expect(words[2]).toContain('231 of 1,292')
  expect(words[3]).toContain('12 reports, one failure.')
  expect(words[3]).toContain('2 PIOSs')
  expect(words[4]).toContain('When we identify the problem, we find its cause')
  expect(words[5]).toContain('205 of the 231')
  expect(words[5]).toContain('26 are still lost')
  // It says where each correction is tested, and when it goes to the clients.
  for (const scene of [words[5], words[6]]) expect(scene).toMatch(/inside Codara/)
  // The reader goes out only after the two drills.
  expect(words[9]).toContain('Only now')
  expect(words[6]).toContain('1,292')
  expect(words[6]).toContain('Nothing is lost')
  expect(words[7]).toContain('Before the corrected reader goes to any client, the drill gives it every format that failed before')
  expect(words[7]).toContain('on saved copies inside Codara')
  expect(words[7]).toContain('If one notice is missing, the new version must not go out')
  // The guard is not tested here, and the page says where.
  expect(words[7]).toContain('The guard has its own drill, in the next step')
  // The last note must say the same moment, and the same rule.
  expect(scenes[9].how.text).toMatch(/Before each new version[^]*must not go out/)
  // The drill of the guard first says its purpose: the guard judges the correction.
  expect(words[8]).toContain('Who checks the guard?')
  expect(words[8]).toContain('The guard tells me if my correction works. Before I believe it, I check that the guard works too')
})

test('skips the second correction in a week where the first one is enough', () => {
  expect(tellWeek(runWeek(mixed, 2)).map(({ show }) => show)).toEqual(['ask', 'read', 'reports', 'pattern', 'cause', 'solved', 'drill', 'guard', 'better'])
})

test('does not say that all is solved when something is still lost', () => {
  const words = JSON.stringify(tellWeek({ ...savedWeek.week, lostAfter: 3 }))
  expect(words).toContain('3 are still lost')
  expect(words).not.toContain('Nothing is lost')
})

test('says which formats failed this week, and only if they really failed', () => {
  const { week } = savedWeek
  expect(failedFormats(week)).toEqual(['notice-alone', 'department-alone'])
  expect(failedFormats({ ...week, lostOnce: 0 })).toEqual(['notice-alone'])
  expect(failedFormats({ ...week, lost: 26 })).toEqual(['department-alone'])
  expect(failedFormats({ ...week, lost: 0, lostOnce: 0 })).toEqual([])
})
