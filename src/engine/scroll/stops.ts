import { $ } from '../core/dom'
import { clamp } from '../core/math'
import type { Runtime } from '../core/runtime'
import type { ProgrammeScene } from '../programme'
import type { Ways } from '../ways/position'

/** The height of the menu bar once the page has scrolled. */
const NAV = 66

/** The first and the last scroll position to rest at in a section. */
export type Rest = [first: number, last: number]

/** Every place where the page can come to rest, measured from the layout as it is now. */
export function createStops({ topOf, pinH }: Runtime, programme: ProgrammeScene, ways: Ways) {
  const meet = $('#meet')
  const awards = $('#awards')
  const finale = $('#finale')
  const blocks = { passes: $('#passes'), partners: $('#partners'), faq: $('#faq') }

  const pageEnd = () => document.documentElement.scrollHeight - innerHeight
  const nightRest = (): Rest => [programme.eventAt(0), programme.eventAt(programme.count - 1)]
  const waysRest = (): Rest => [ways.wayStop(0), ways.wayStop(ways.items.length - 1)]
  const finaleIsPinned = () => finale.offsetHeight > innerHeight * 1.5

  /** Where the pinned scenes end: from there on a phone scrolls freely. */
  const scenicEnd = () => nightRest()[1]

  /** A section that fits is centred below the menu; a taller one rests at its head and at its foot. */
  function rest(el: HTMLElement): Rest {
    const style = getComputedStyle(el)
    const paddingTop = parseFloat(style.paddingTop)
    const height = el.offsetHeight - paddingTop - parseFloat(style.paddingBottom)
    const top = topOf(el) + paddingTop
    const room = innerHeight - NAV
    if (height <= room) {
      const y = top - NAV - (room - height) / 2
      return [y, y]
    }
    return [top - NAV - 28, top + height + 28 - innerHeight]
  }

  function all(): number[] {
    const ih = innerHeight
    const max = pageEnd()
    const hero = pinH() - ih
    const places = [
      0,
      hero * 0.61, // Shiva among the stars, with the words
      hero + ih * 0.5, // the timer
      hero + ih * 2.12, // the film
      topOf(meet) + ih * 0.15, // the first three speakers
      topOf(meet) + ih * 0.72, // the other three
      ...ways.items.map((_, i) => ways.wayStop(i)),
      ...rest(awards),
      ...Array.from({ length: programme.count }, (_, i) => programme.eventAt(i)),
    ]
    for (const el of Object.values(blocks)) {
      const [from, to] = rest(el)
      places.push(from)
      for (let y = from; to - y > 4;) {
        y = Math.min(to, y + ih * 0.75)
        places.push(y)
      }
    }
    if (finaleIsPinned()) places.push(topOf(finale)) // the temple at dusk, and then the sunrise
    places.push(max)
    return places
      .map((y) => clamp(Math.round(y), 0, max))
      .filter((y, i, list) => !i || y - list[i - 1] > 8)
  }

  return { all, rest, nightRest, waysRest, scenicEnd, finaleIsPinned, meet, awards, finale, blocks }
}

export type Stops = ReturnType<typeof createStops>
