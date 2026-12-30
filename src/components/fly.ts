// Moves elements from an old place to their new one, so that the eye can follow the same square. It must not change where they end.

/** Where some elements are now, in order. */
export const placesOf = (elements: Iterable<Element>) => Array.from(elements, (element) => element.getBoundingClientRect())

/** True when the person has asked the computer for less movement. */
export const prefersCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Changes the page while the old picture fades into the new one. An older browser changes it at once. */
export function changeSoftly(change: () => void) {
  if (prefersCalm() || !document.startViewTransition) change()
  // A second change can interrupt the first one. The part is right in any case, so there is nothing to repair.
  else document.startViewTransition(change).ready.catch(() => {})
}

/** Scrolls to an element slowly enough to follow it, and then calls `arrived`. It stops if the reader moves the page. */
export function glideTo(element: Element, arrived: () => void, duration = 1400) {
  if (prefersCalm()) return arrived()
  const from = scrollY
  const distance = element.getBoundingClientRect().top - parseFloat(getComputedStyle(element).scrollMarginTop)
  const start = performance.now()
  let stopped = false
  for (const name of ['wheel', 'touchstart', 'keydown']) {
    window.addEventListener(name, () => (stopped = true), { once: true, passive: true })
  }
  function step(now: number) {
    if (stopped) return
    const time = Math.min(1, Math.max(0, now - start) / duration)
    // Slow at the start and at the end.
    scrollTo({ top: from + distance * ((1 - Math.cos(Math.PI * time)) / 2), behavior: 'instant' })
    if (time < 1) requestAnimationFrame(step)
    else arrived()
  }
  requestAnimationFrame(step)
}

/** Starts each element from an old place. With more elements than places, some leave from the same one. */
export function flyFrom(elements: Element[], places: DOMRect[], { duration = 900, delay = 5 } = {}) {
  if (places.length === 0 || prefersCalm()) return
  // Measure everything first. Moving while measuring would be slow.
  const trips = elements.map((element, index) => ({
    element,
    from: places[index % places.length],
    to: element.getBoundingClientRect(),
  }))
  trips.forEach(({ element, from, to }, index) => {
    const x = from.left + from.width / 2 - (to.left + to.width / 2)
    const y = from.top + from.height / 2 - (to.top + to.height / 2)
    element.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(${from.width / (to.width || 1)})` }, { transform: 'none' }],
      { duration, delay: index * delay, easing: 'cubic-bezier(.45, .05, .2, 1)', fill: 'backwards' },
    )
  })
}

/** How long one turn of trips lasts. The next one starts when the squares have landed. */
export const TURN_MS = 1000

/** A square that goes between two stops, which are the elements with these names in `data-stop`. */
export type Travel = { square: Element; from: string; to: string; turn: number; place: number }

/** Sends small squares from stop to stop inside a box. They wait their turn, and repeat only while something is really waiting. Returns how to stop them. */
export function travel(box: Element, travels: Travel[], { turnMs = TURN_MS, repeat = false } = {}) {
  const moving: Animation[] = []
  const stop = () => moving.forEach((animation) => animation.cancel())
  if (prefersCalm()) return stop
  const corner = box.getBoundingClientRect()
  const centre = (stop: string) => {
    const place = box.querySelector(`[data-stop="${stop}"]`)?.getBoundingClientRect()
    return place && { x: place.left + place.width / 2 - corner.left, y: place.top + place.height / 2 - corner.top }
  }
  // Measure everything first. Moving while measuring would be slow.
  const trips = travels.map((trip) => ({ ...trip, start: centre(trip.from), end: centre(trip.to) }))
  for (const { square, start, end, turn, place } of trips) {
    if (!start || !end) continue
    const animation = square.animate(
      [
        { transform: `translate(${start.x}px, ${start.y}px)`, opacity: 1 },
        { transform: `translate(${end.x}px, ${end.y}px)`, opacity: 1 },
      ],
      {
        duration: turnMs * 0.62,
        // One after another, so that a person can count them.
        delay: turn * turnMs + place * turnMs * 0.055,
        easing: 'cubic-bezier(.45, .05, .3, 1)',
        iterations: repeat ? Infinity : 1,
      },
    )
    moving.push(animation)
  }
  return stop
}
