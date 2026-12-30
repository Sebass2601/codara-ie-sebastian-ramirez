// Moves elements from an old place to their new one, so that the eye can follow the same square. It must not change where they end.

/** Where some elements are now, in order. */
export const placesOf = (elements: Iterable<Element>) => Array.from(elements, (element) => element.getBoundingClientRect())

/** True when the person has asked the computer for less movement. */
export const prefersCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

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
