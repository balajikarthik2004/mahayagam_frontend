import { $, $$ } from '../core/dom'
import { clamp, smooth } from '../core/math'
import type { Runtime } from '../core/runtime'

/** Where the pictures stand on the page, and what each one looks like at a scroll position. */
export function createWays({ topOf }: Runtime) {
  const waysEl = $('#ways')
  const wayItems = $$('#ways-list > li')
  // each picture rests for a moment, then the scroll carries it into the next
  const WAY = 0.3,
    wayStop = (i: number) => topOf(waysEl) + innerHeight * (0.4 + i * WAY)
  const goWay = (n: number) => scrollTo({ top: Math.round(wayStop(n)), behavior: 'smooth' })
  const waysAt = (g: number) => {
    // where they stand at scroll position g
    const ih = innerHeight,
      top = topOf(waysEl),
      n = wayItems.length - 1,
      w0 = (g - top) / ih + 0.85,
      held = clamp(w0 - 1.25, 0, n * WAY),
      w = w0 - held,
      x = held / WAY,
      i = Math.min(n, Math.floor(x + 1e-6)),
      j = Math.min(n, i + 1),
      f = i === j ? 0 : clamp((x - i - 0.1) / 0.8, 0, 1)
    return {
      top,
      w,
      i,
      j,
      f,
      exp: i + (j - i) * f,
      sh: clamp((w + 0.1) / 0.65, 0, 1), // light gathers to the centre and draws Him
      img: smooth(clamp((w - 0.36) / 0.36, 0, 1)), // He comes through the light
      at: clamp((w - 0.62) / 0.5, 0, 1), // and the light lets go of Him, into the night around Him
      words: smooth(clamp((w - 1.32) / 0.18, 0, 1)), // after the dawn, the words go first
      /** then He dims from the foot up */
      out: smooth(clamp((w - 1.36) / 0.28, 0, 1)),
    }
  }
  return { el: waysEl, items: wayItems, wayStop, goWay, waysAt }
}
export type Ways = ReturnType<typeof createWays>
export type WaysPosition = ReturnType<Ways['waysAt']>
