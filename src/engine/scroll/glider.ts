import { clamp } from '../core/math'
import type { Runtime } from '../core/runtime'
import type { Stops } from './stops'

/** A movement under way. */
export interface Run {
  to: number
  dir: number
  /** Top speed, in pixels a second. */
  cap: number
  /** Set while the wheel is still turning: when it last did, and the stop it may not pass. */
  wheel?: { seen: number; limit: number }
}

/** Moves the page to a place with a soft pull: it starts at once, and a new push joins the one before. */
export function createGlider({ scope, topOf }: Runtime, stops: Stops) {
  let run: Run | null = null
  let at = 0
  let velocity = 0
  let put = -1 // where the last frame left the page, to notice when something else moves it
  let clock = 0
  let going = false

  const halt = () => {
    run = null
    velocity = 0
  }

  function move(now: number) {
    if (!run) {
      going = false
      return
    }
    const dt = Math.min(0.034, Math.max(0.001, (now - clock) / 1000))
    clock = now
    // something else moved the page: let it
    if (put >= 0 && Math.abs(scrollY - put) > 4) {
      halt()
      going = false
      return
    }
    if (run.wheel && now - run.wheel.seen > 130) run = settleAfterWheel(run)

    // a critically damped spring with a speed limit
    const time = run.wheel ? 0.3 : 0.34
    const far = clamp(at - run.to, -run.cap * time, run.cap * time)
    const goal = at - far
    const omega = 2 / time
    const x = omega * dt
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
    const k = (velocity + omega * far) * dt
    velocity = (velocity - omega * k) * decay
    at = goal + (far + k) * decay

    if (!run.wheel && Math.abs(run.to - at) < 0.6 && Math.abs(velocity) < 12) at = run.to
    scrollTo({ top: at, behavior: 'instant' })
    put = scrollY
    if (!run.wheel && at === run.to) {
      halt()
      going = false
      return
    }
    scope.frame(move)
  }

  function start(next: Run) {
    if (!run) {
      at = scrollY
      velocity = 0
    }
    run = next
    put = -1
    if (going) return
    going = true
    clock = performance.now() - 16
    scope.frame(move)
  }

  /** A scene takes a second or more, never faster than a calm walk; the sunrise is slower still. */
  function calmSpeed(from: number, to: number): number {
    const ih = innerHeight
    const distance = Math.abs(to - from)
    const isSunrise = to > from && from >= topOf(stops.finale) - 9 && distance > ih
    return isSunrise ? ih * 0.55 : clamp(distance / 1.1, ih * 0.3, ih * 0.95)
  }
  const pace = (from: number, to: number) =>
    Math.max(calmSpeed(from, to), Math.abs(to - from) / 2.6)

  const glide = (to: number, dir: number) => start({ to, dir, cap: pace(run ? at : scrollY, to) })

  /** The hand has stopped: on to the scene it was heading for, or back if it had hardly moved. */
  function settleAfterWheel({ to: y, dir }: Run): Run {
    const places = stops.all()
    const near = innerHeight * 0.1
    let to: number
    if (dir > 0) {
      const before = places.filter((v) => v <= y + 1).pop() ?? places[0]
      to = y - before < near ? before : (places.find((v) => v > y) ?? places[places.length - 1])
    } else {
      const after = places.find((v) => v >= y - 1) ?? places[places.length - 1]
      to = after - y < near ? after : (places.filter((v) => v < y).pop() ?? places[0])
    }
    return { to, dir, cap: pace(at, to) }
  }

  /** One scene on, or one back. */
  function step(dir: number) {
    const y = run ? run.to : scrollY
    const gap = innerHeight * 0.04
    const places = stops.all()
    const to = dir > 0 ? places.find((v) => v > y + gap) : places.findLast((v) => v < y - gap)
    if (to !== undefined) glide(to, dir)
  }

  return {
    halt,
    start,
    glide,
    step,
    calmSpeed,
    /** Where the page is, or is heading. */
    get run() {
      return run
    },
    get position() {
      return run ? at : scrollY
    },
    /** Hands the speed of a swipe over to the glide that follows it. */
    carry(speed: number) {
      if (run) velocity = clamp(speed, -run.cap, run.cap)
    },
  }
}

export type Glider = ReturnType<typeof createGlider>
