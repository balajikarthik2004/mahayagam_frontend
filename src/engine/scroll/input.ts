import type { Runtime } from '../core/runtime'
import type { Glider } from './glider'
import type { Stops } from './stops'

const dialogIsOpen = () => !!document.querySelector('dialog[open]')

/**
 * A push of the wheel or the touchpad carries the page to the next scene and no further, however hard it was;
 * keep scrolling and it walks on from scene to scene.
 */
export function listenToWheel({ scope }: Runtime, stops: Stops, glider: Glider): void {
  let places: number[] = []
  let measuredAt = -1e9
  let peak = 0
  let last = -1e9

  scope.on(
    window,
    'wheel',
    (e) => {
      const sideways = Math.abs(e.deltaY) < Math.abs(e.deltaX)
      if (e.ctrlKey || e.metaKey || e.shiftKey || dialogIsOpen() || sideways) return
      e.preventDefault()
      const dir = Math.sign(e.deltaY)
      if (!dir) return

      const ih = innerHeight
      const now = performance.now()
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? ih : 1
      const delta = Math.abs(e.deltaY) * unit
      const push = Math.min(ih * 0.5, delta >= 80 ? (delta / 100) * ih * 0.24 : delta * 1.5)

      // a touchpad runs on by itself after a swipe, weaker and weaker: that is no new push
      peak = Math.max(delta, now - last > 200 ? 0 : peak * 0.97)
      last = now
      const fading = delta < peak * 0.6
      const { run } = glider
      if (fading ? !run?.wheel || run.dir !== dir : run && !run.wheel && delta < 5) return

      if (now - measuredAt > 300) {
        places = stops.all()
        measuredAt = now
      }
      const first = places[0]
      const final = places[places.length - 1]
      const from = run && run.dir === dir ? run.to : glider.position
      const edge = glider.position + dir * ih * 0.06
      const ahead =
        dir > 0
          ? (places.find((v) => v > edge) ?? final)
          : (places.findLast((v) => v < edge) ?? first)
      const behind =
        dir > 0
          ? (places.findLast((v) => v <= edge) ?? first)
          : (places.find((v) => v >= edge) ?? final)
      const limit = fading && run?.wheel ? run.wheel.limit : ahead
      glider.start({
        to: dir > 0 ? Math.min(from + push, limit) : Math.max(from - push, limit),
        dir,
        cap: fading && run ? run.cap : glider.calmSpeed(behind, limit),
        wheel: { seen: now, limit },
      })
    },
    { passive: false },
  )
}

const KEY_DIRECTION: Record<string, number> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }

export function listenToKeys({ scope }: Runtime, glider: Glider): void {
  scope.on(window, 'keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || dialogIsOpen()) return
    if (e.key === 'Home' || e.key === 'End') glider.halt()
    const isSpace = e.key === ' '
    const dir = isSpace ? (e.shiftKey ? -1 : 1) : KEY_DIRECTION[e.key]
    if (!dir) return
    const control =
      e.target instanceof Element && e.target.closest('input,textarea,select,button,a,summary')
    if (control && (isSpace || control.matches('input,textarea,select'))) return
    e.preventDefault()
    if (!glider.run || !e.repeat) glider.step(dir)
  })
}

/** On a phone the page stays under the finger; when it lifts, a swipe carries on to the next scene and no further. */
export function listenToTouch({ scope }: Runtime, stops: Stops, glider: Glider): void {
  let fingerDown = false
  let movedByTouch = false
  let startY = 0
  let idle = 0
  let trail: [time: number, y: number][] = [] // the last moments of the swipe: its speed as the finger lifts

  const settleSoon = () => {
    clearTimeout(idle)
    idle = scope.timeout(settle, 170)
  }

  function settle() {
    if (fingerDown || glider.run || !movedByTouch || dialogIsOpen()) return
    movedByTouch = false
    const y = scrollY
    const ih = innerHeight
    const places = stops.all()
    if (y > stops.scenicEnd()) return
    const near = places.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a))
    if (Math.abs(near - y) < ih * 0.05) return
    const dir = Math.sign(y - startY) || 1
    const barelyMoved = Math.abs(y - startY) < ih * 0.06
    const next = dir > 0 ? places.find((v) => v > y) : places.findLast((v) => v < y)
    const to = barelyMoved ? near : next
    if (to !== undefined) glider.glide(to, dir)
  }

  /** Carries a swipe to the next scene. False when the page should be left to scroll freely. */
  function carryOn(): boolean {
    const y = scrollY
    const ih = innerHeight
    const places = stops.all()
    const scenic = stops.scenicEnd()
    const dir = Math.sign(y - startY)
    if (dialogIsOpen() || glider.run || Math.abs(y - startY) < 6) return false
    const firstFree = places.find((v) => v > scenic + 9) ?? scenic
    if (dir > 0 ? startY > scenic + 9 : y > firstFree - ih * 0.04) return false
    const to =
      dir > 0
        ? places.find((v) => v > y - ih * 0.1 && v > startY + ih * 0.04)
        : places.findLast((v) => v < y + ih * 0.1 && v < startY - ih * 0.04)
    if (to === undefined) return false

    const first = trail[0]
    const last = trail[trail.length - 1]
    const speed =
      first && last[0] - first[0] > 15 ? ((last[1] - first[1]) / (last[0] - first[0])) * 1000 : 0
    // the phone's own run-on ends here
    const { style } = document.documentElement
    style.overflowY = 'hidden'
    window.setTimeout(() => {
      style.overflowY = ''
    }, 60)
    glider.glide(to, dir)
    glider.carry(speed)
    return true
  }

  const passive = { passive: true }
  scope.on(
    window,
    'touchstart',
    () => {
      fingerDown = true
      glider.halt()
      trail = []
      startY = scrollY
      clearTimeout(idle)
    },
    passive,
  )
  scope.on(
    window,
    'touchmove',
    () => {
      const now = performance.now()
      trail.push([now, scrollY])
      trail = trail.filter(([time]) => now - time < 90)
    },
    passive,
  )
  for (const type of ['touchend', 'touchcancel'] as const) {
    scope.on(
      window,
      type,
      (e) => {
        if (e.touches.length) return
        fingerDown = false
        clearTimeout(idle)
        movedByTouch = Math.abs(scrollY - startY) > 6
        if (type === 'touchend' && carryOn()) return
        settleSoon()
      },
      passive,
    )
  }
  scope.on(
    window,
    'scroll',
    () => {
      if (movedByTouch && !glider.run) settleSoon()
    },
    passive,
  )
}
