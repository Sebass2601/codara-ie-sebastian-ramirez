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
