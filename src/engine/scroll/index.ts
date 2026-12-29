import { $ } from '../core/dom'
import { clamp } from '../core/math'
import type { Runtime } from '../core/runtime'
import type { ProgrammeScene } from '../programme'
import type { Ways } from '../ways/position'
import { createGlider, type Glider } from './glider'
import { listenToKeys, listenToTouch, listenToWheel } from './input'
import { createStops, type Stops } from './stops'

const maxScroll = () => document.documentElement.scrollHeight - innerHeight

/** The gold line at the top of the window: how far down the page you are. */
function mountProgressLine({ scope }: Runtime): void {
  const line = $('#go-far')
  const show = () => {
    const done = clamp(scrollY / Math.max(1, maxScroll()), 0, 1)
    line.style.transform = `scaleX(${done.toFixed(4)})`
  }
  scope.on(window, 'scroll', show, { passive: true })
  show()
}

/** The round button in the margin: on to the next section. */
function mountNextButton({ scope }: Runtime, stops: Stops, glider: Glider): void {
  const button = $('#go-next')
  scope.on(button, 'click', () => {
    const y = glider.run ? glider.run.to : scrollY
    const [first, last] = stops.nightRest()
    // from inside the programme it leaves for the passes, instead of stopping at every event
    if (y > first - 9 && y < last - 9) glider.glide(stops.rest(stops.blocks.passes)[0], 1)
    else glider.step(1)
  })
  scope.on(
    window,
    'scroll',
    () => {
      const atEnd = scrollY > document.documentElement.scrollHeight - innerHeight * 1.05
      button.classList.toggle('end', atEnd)
    },
    { passive: true },
  )
}

/**
 * Scrolling: the page follows the wheel or the touchpad at once and never waits; when the hand stops, it comes to
 * rest on the next scene.
 */
export function mountScroll(rt: Runtime, programme: ProgrammeScene, ways: Ways): void {
  const { scope } = rt
  const stops = createStops(rt, programme, ways)
  const glider = createGlider(rt, stops)

  listenToWheel(rt, stops, glider)
  listenToKeys(rt, glider)
  listenToTouch(rt, stops, glider)
  mountProgressLine(rt)
  mountNextButton(rt, stops, glider)

  // a tap leads somewhere: the page lets go of its own way
  scope.on(window, 'mousedown', glider.halt)
  scope.on(
    document,
    'click',
    (e) => {
      if (!(e.target instanceof Element && e.target.closest('#go-next'))) glider.halt()
    },
    true,
  )

  // without GSAP the page still scrolls, only flat
  import('./transitions')
    .then(({ mountTransitions }) => {
      if (scope.active) mountTransitions(rt, stops)
    })
    .catch((error: unknown) => console.warn('Section transitions are off:', error))
}
