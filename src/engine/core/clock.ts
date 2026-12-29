import type { Scope } from './scope'

export interface Clock {
  /** Runs a callback on the next shared frame. */
  raf: (callback: FrameRequestCallback) => void
  /** The pixel ratio a canvas should use: the screen's, up to `cap`, scaled by the current quality. */
  res: (cap: number) => number
  /** Called when the quality level drops, so canvases can resize. */
  onQuality: (() => void)[]
}

const QUALITY_STEPS = [1, 0.8, 0.62]
const ACTIVITY = ['scroll', 'wheel', 'pointermove', 'pointerdown', 'keydown', 'resize'] as const

/** One clock for every loop, and a quality level that follows what the computer can do. */
export function createClock(scope: Scope): Clock {
  const root = document.documentElement
  const born = performance.now()
  const onQuality: (() => void)[] = []
  let quality = QUALITY_STEPS[0]
  let level = 0
  let queue = new Set<FrameRequestCallback>()
  let asked = false
  let lastFrame = 0
  let busyUntil = born + 6000
  let calm = false
  let samples = 0
  let total = 0

  const setCalm = (value: boolean) => {
    if (value === calm) return
    calm = value
    root.classList.toggle('calm', value)
  }
  const wake = () => {
    busyUntil = performance.now() + 2000
    setCalm(false)
  }
  for (const type of ACTIVITY) scope.on(window, type, wake, { passive: true })
  scope.add(() => root.classList.remove('calm'))

  // at rest, let the browser sleep between frames
  const ask = () => {
    if (calm) scope.timeout(() => scope.frame(run), 20)
    else scope.frame(run)
  }

  // a second or so of slow frames: draw fewer pixels
  const watchQuality = (now: number, elapsed: number) => {
    if (calm || elapsed >= 250 || now - born <= 5000 || level >= QUALITY_STEPS.length - 1) return
    total += elapsed
    if (++samples < 60) return
    if (total / samples > 24) {
      quality = QUALITY_STEPS[++level]
      for (const resize of onQuality) resize()
    }
    samples = total = 0
  }

  function run(now: number) {
    const elapsed = now - lastFrame
    setCalm(now > busyUntil)
    // every frame up to 100 a second, every second one on faster screens; about 30 when nobody is touching the page.
    // (Skipping on a 90 Hz phone would leave 45, slower than the page moves.)
    if (elapsed < (calm ? 28 : 9)) {
      scope.frame(run)
      return
    }
    lastFrame = now
    asked = false
    watchQuality(now, elapsed)
    const callbacks = queue
    queue = new Set()
    for (const callback of callbacks) {
      try {
        callback(now)
      } catch (error) {
        console.error(error)
      }
    }
  }

  return {
    onQuality,
    res: (cap) => Math.min(devicePixelRatio || 1, cap) * quality,
    raf(callback) {
      queue.add(callback)
      if (asked) return
      asked = true
      ask()
    },
  }
}
