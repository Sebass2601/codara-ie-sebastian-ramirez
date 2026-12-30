// Checks that a part of the page always changes, with a soft change or without it.
import { afterEach, expect, test, vi } from 'vitest'
import { changeSoftly, glideTo, travel, TURN_MS } from './fly'

afterEach(() => vi.unstubAllGlobals())

function browser({ calm, soft }: { calm: boolean; soft: boolean }) {
  const startViewTransition = vi.fn((change: () => void) => {
    change()
    // This is what a browser does when another change comes too soon.
    return { ready: Promise.reject(new Error('skipped')) }
  })
  vi.stubGlobal('matchMedia', () => ({ matches: calm }))
  vi.stubGlobal('document', soft ? { startViewTransition } : {})
  return startViewTransition
}

test('uses the soft change of the browser', () => {
  const [start, change] = [browser({ calm: false, soft: true }), vi.fn()]
  changeSoftly(change)
  expect(start).toHaveBeenCalledOnce()
  expect(change).toHaveBeenCalledOnce()
})

test('changes at once in an older browser, or when the person asked for less movement', () => {
  for (const options of [{ calm: false, soft: false }, { calm: true, soft: true }]) {
    const [start, change] = [browser(options), vi.fn()]
    changeSoftly(change)
    expect(start).not.toHaveBeenCalled()
    expect(change).toHaveBeenCalledOnce()
  }
})

/** A window that only moves when the test draws the next frame. The place is 1,000 px below, with 24 px of margin. */
function scrollable(calm: boolean) {
  const seen: number[] = []
  const heard: Record<string, () => void> = {}
  let frame: ((now: number) => void) | null = null
  vi.stubGlobal('matchMedia', () => ({ matches: calm }))
  vi.stubGlobal('window', { addEventListener: (name: string, stop: () => void) => (heard[name] = stop) })
  vi.stubGlobal('scrollY', 0)
  vi.stubGlobal('performance', { now: () => 0 })
  vi.stubGlobal('scrollTo', ({ top }: { top: number }) => seen.push(top))
  vi.stubGlobal('getComputedStyle', () => ({ scrollMarginTop: '24px' }))
  vi.stubGlobal('requestAnimationFrame', (next: (now: number) => void) => (frame = next))
  const draw = (now: number) => {
    const next = frame
    frame = null
    next?.(now)
  }
  return { seen, heard, draw, place: { getBoundingClientRect: () => ({ top: 1000 }) } as Element }
}

test('glides to a place without a jump, and ends exactly there', () => {
  const { seen, draw, place } = scrollable(false)
  const arrived = vi.fn()
  glideTo(place, arrived)
  for (let now = 0; now <= 2000; now += 50) draw(now)
  expect(seen.at(-1)).toBe(976)
  seen.forEach((top, index) => expect(top - (seen[index - 1] ?? 0)).toBeGreaterThanOrEqual(0))
  // The first and the last steps are small, so that it starts and stops softly.
  expect(seen[1]).toBeLessThan(10)
  expect(976 - seen.at(-2)!).toBeLessThan(10)
  expect(arrived).toHaveBeenCalledOnce()
})

test('stops gliding when the reader moves the page', () => {
  const { seen, heard, draw, place } = scrollable(false)
  const arrived = vi.fn()
  glideTo(place, arrived)
  for (let now = 0; now <= 400; now += 50) draw(now)
  const steps = seen.length
  heard.wheel()
  for (let now = 450; now <= 2000; now += 50) draw(now)
  expect(seen).toHaveLength(steps)
  expect(arrived).not.toHaveBeenCalled()
})

test('goes there at once when the person asked for less movement', () => {
  const { seen, place } = scrollable(true)
  const arrived = vi.fn()
  glideTo(place, arrived)
  expect(seen).toEqual([])
  expect(arrived).toHaveBeenCalledOnce()
})

/** A box with two stops of 100 by 40 px, and a square that remembers how it moved. */
function boxWithStops(calm: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: calm }))
  const place = (left: number, top: number) => ({ getBoundingClientRect: () => ({ left, top, width: 100, height: 40 }) })
  const stops: Record<string, unknown> = { '[data-stop="a"]': place(20, 30), '[data-stop="b"]': place(220, 30) }
  const box = { ...place(10, 10), querySelector: (name: string) => stops[name] ?? null } as unknown as Element
  const cancel = vi.fn()
  const animate = vi.fn(() => ({ cancel }))
  return { cancel, box, animate, square: { animate } as unknown as Element }
}

test('a square travels from the centre of one stop to the centre of the next one, in its turn', () => {
  const { box, animate, square, cancel } = boxWithStops(false)
  const stop = travel(box, [{ square, from: 'a', to: 'b', turn: 2, place: 0 }])
  const [frames, options] = animate.mock.calls[0] as unknown as [Keyframe[], KeyframeAnimationOptions]
  expect(frames[0].transform).toContain('translate(60px, 40px)')
  expect(frames.at(-1)!.transform).toContain('translate(260px, 40px)')
  expect(options.delay).toBe(2 * TURN_MS)
  // When the scene ends, nothing keeps moving.
  stop()
  expect(cancel).toHaveBeenCalledOnce()
})

test('no square travels when the person asked for less movement, or when a stop is not there', () => {
  const calm = boxWithStops(true)
  travel(calm.box, [{ square: calm.square, from: 'a', to: 'b', turn: 0, place: 0 }])
  const lost = boxWithStops(false)
  travel(lost.box, [{ square: lost.square, from: 'a', to: 'nowhere', turn: 0, place: 0 }])
  expect(calm.animate).not.toHaveBeenCalled()
  expect(lost.animate).not.toHaveBeenCalled()
})
