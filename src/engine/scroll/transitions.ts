import { gsap } from 'gsap'
import { $$ } from '../core/dom'
import { clamp } from '../core/math'
import type { Runtime } from '../core/runtime'
import type { Stops } from './stops'

type Value = number | ((index: number) => number)
/** A place in depth. Every move names the same properties, so a move in and a move out never disagree. */
type Place = Partial<
  Record<'x' | 'y' | 'z' | 'rotationX' | 'rotationY' | 'scale' | 'opacity', Value>
>
interface Move {
  targets: HTMLElement[]
  kind: 'in' | 'out'
  timeline: gsap.core.Timeline
  from: number
  to: number
  progress: number
}

const DEPTH = { transformPerspective: 1300, force3D: true }
const FLAT = { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, scale: 1, opacity: 1 }

const vh = (v: number) => () => (innerHeight * v) / 100
const vw = (v: number) => () => (innerWidth * v) / 100
/** Left, middle, right. */
const side = (v: number) => (i: number) => (i - 1) * v
const elements = (target: string | HTMLElement[]) =>
  typeof target === 'string' ? $$(target) : target

const createTimeline = () =>
  gsap.timeline({
    paused: true,
    defaults: { duration: 1, ease: 'none', immediateRender: false },
  })

/** `at` and `each` hold a card back a little, inside one move, so it waits out of sight and not in its place. */
function addMove(
  timeline: gsap.core.Timeline,
  target: string | HTMLElement[],
  away: Place,
  coming: boolean,
  at = 0,
  each = 0,
) {
  const list = elements(target)
  const length = 1 - Math.min(0.6, at + (list.length - 1) * each)
  const soft = gsap.parseEase(coming ? 'sine.out' : 'power1.in')
  list.forEach((el, i) => {
    const wait = at + i * each
    const far = Object.fromEntries(
      Object.entries(away).map(([key, value]) => [
        key,
        typeof value === 'function' ? value(i) : value,
      ]),
    )
    timeline.fromTo(
      el,
      { ...FLAT, ...DEPTH, ...(coming ? far : {}) },
      {
        ...FLAT,
        ...DEPTH,
        ...(coming ? {} : far),
        ease: (t: number) => soft(clamp((t - wait) / length, 0, 1)),
      },
      0,
    )
  })
}
type Timeline = gsap.core.Timeline
type Target = string | HTMLElement[]
const from = (t: Timeline, q: Target, away: Place, at?: number, each?: number) =>
  addMove(t, q, away, true, at, each)
const to = (t: Timeline, q: Target, away: Place) => addMove(t, q, away, false)

/** Where an element stands in the page, without the transforms on it. */
function layoutTop(el: HTMLElement): number {
  let top = 0
  for (let e: Element | null = el; e instanceof HTMLElement; e = e.offsetParent) top += e.offsetTop
  return top
}

/** Builds the change between each two sections, for the window as it is now. */
function buildMoves({ topOf }: Runtime, stops: Stops): Move[] {
  const moves: Move[] = []
  const narrow = innerWidth <= 900
  const { meet, awards, finale, blocks } = stops
  const ways = stops.waysRest()
  const stage = stops.rest(awards)
  const night = stops.nightRest()
  const passes = stops.rest(blocks.passes)
  const partners = stops.rest(blocks.partners)
  const faq = stops.rest(blocks.faq)

  const push = (kind: Move['kind'], timeline: Timeline, a: number, b: number) =>
    moves.push({
      kind,
      timeline,
      targets: timeline.getChildren().flatMap((tween) => (tween as gsap.core.Tween).targets()),
      from: a,
      to: b,
      progress: 0,
    })

  // the new section is there by the middle of the way, and the old one lingers: the screen is never empty
  const change = (
    a: number,
    b: number,
    leave: ((t: Timeline) => void) | null,
    arrive: (t: Timeline) => void,
  ) => {
    const distance = b - a
    if (distance < 40) return
    if (leave) {
      const out = createTimeline()
      leave(out)
      push('out', out, a + distance * 0.2, a + distance * 0.92)
    }
    const into = createTimeline()
    arrive(into)
    push('in', into, a, a + distance * 0.52)
  }

  // on a phone the cards stand one below the other, so each turns in as it comes up
  const oneByOne = (selector: string, away: Place) => {
    for (const el of $$(selector)) {
      const top = layoutTop(el)
      const into = createTimeline()
      from(into, [el], away)
      push('in', into, top - innerHeight * 0.98, top - innerHeight * 0.55)
    }
  }

  // the speakers give way; the picture turns to face you
  change(topOf(meet) + innerHeight * 0.72, ways[0], null, (t) =>
    from(t, '.ways-stage', { rotationY: narrow ? 10 : 14, x: vw(5), z: -180, opacity: 0 }),
  )

  // the picture turns away; the lights go up on the awards
  change(
    ways[1],
    stage[0],
    (t) => to(t, '.ways-stage', { rotationY: narrow ? -10 : -14, x: vw(-5), z: -180, opacity: 0 }),
    (t) => from(t, '.awards-stage', { y: vh(5), scale: 0.97, opacity: 0 }),
  )

  // the stage goes dark; the night comes up
  change(
    stage[1],
    night[0],
    (t) => to(t, '.awards-stage', { y: vh(-5), scale: 0.975, opacity: 0 }),
    (t) => from(t, '.night-stage', { rotationX: 12, y: vh(8), z: -220, opacity: 0 }),
  )

  // the night sinks; the passes open like a fan
  change(
    night[1],
    passes[0],
    (t) => to(t, '.night-stage', { rotationX: 16, y: vh(12), z: -220, opacity: 0 }),
    (t) => {
      from(t, '.passes-head', { rotationX: -14, y: vh(6), z: -140, opacity: 0 })
      if (narrow) return
      const fan: Place = { rotationY: side(-24), x: side(-40), y: vh(8), z: -160, opacity: 0 }
      from(t, '.pass', fan, 0.1, 0.08)
    },
  )
  if (narrow) oneByOne('.pass', { rotationX: -16, y: 48, z: -140, opacity: 0 })

  // the passes swing open like temple doors; the sponsor cards stand up one after another
  change(
    passes[1],
    partners[0],
    (t) => {
      to(t, '.passes-head,.pass-trishul canvas', { y: vh(-6), z: -160, opacity: 0 })
      const doors: Place = narrow
        ? { rotationX: 14, y: vh(-6), z: -160, opacity: 0 }
        : { rotationY: side(24), x: side(vw(4)()), y: vh(8), z: -160, opacity: 0 }
      to(t, '.pass', doors)
    },
    (t) => {
      from(t, '.pt-top', { rotationX: -14, y: vh(6), z: -140, opacity: 0 })
      from(t, '.tier', { rotationX: -24, y: vh(8), z: -160, opacity: 0 }, 0.08, 0.07)
    },
  )

  // one side gives way to the next
  change(
    partners[1],
    faq[0],
    (t) => to(t, '.pt-top,.pt-pick', { rotationY: -16, x: vw(-7), y: vh(4), z: -180, opacity: 0 }),
    (t) => {
      from(t, '.faq-head', { rotationY: 16, x: vw(narrow ? 6 : 5), z: -180, opacity: 0 })
      if (narrow) return
      from(t, '.facts', { rotationY: 16, x: vw(6), z: -180, opacity: 0 }, 0.06)
      from(t, '.qa', { rotationY: 18, x: vw(7), z: -180, opacity: 0 }, 0.12)
    },
  )
  if (narrow) oneByOne('.facts,.qa', { rotationY: 12, x: 42, z: -120, opacity: 0 })

  // the questions fall back; the temple rises
  if (stops.finaleIsPinned()) {
    change(
      faq[1],
      topOf(finale),
      (t) => to(t, '.faq-head,.facts,.qa', { rotationX: 14, y: vh(-6), z: -180, opacity: 0 }),
      (t) => from(t, '.fin-stage', { rotationX: -10, y: vh(4), z: -180, scale: 0.95, opacity: 0 }),
    )
  }

  for (const { kind, timeline } of moves) if (kind === 'in') timeline.progress(1).progress(1e-4)
  return moves
}

/** From one section to the next: a move in depth, tied to the scroll between two places to rest, both ways. */
export function mountTransitions(rt: Runtime, stops: Stops): void {
  const { scope } = rt
  let moves: Move[] = []
  let y = scrollY
  let shownAt: number | null = null

  /**
   * Keeps a picture of what is moving, or about to, so the graphics card moves it and nothing is painted again at every
   * new size. Let go of once it is well past, because each one takes memory.
   */
  let held = new Set<HTMLElement>()
  const hold = (next: Set<HTMLElement>) => {
    for (const el of held) if (!next.has(el)) el.style.willChange = ''
    for (const el of next) if (!held.has(el)) el.style.willChange = 'transform, opacity'
    held = next
  }
  const holdAround = (position: number) => {
    const near = innerHeight * 0.4
    const close = moves.filter(({ from, to }) => position > from - near && position < to + near)
    hold(new Set(close.flatMap(({ targets }) => targets)))
  }

  const clear = () => {
    hold(new Set())
    for (const { kind, timeline } of moves) {
      timeline.progress(kind === 'in' ? 1 : 0)
      timeline.kill()
    }
    moves = []
  }
  const build = () => {
    clear()
    shownAt = null
    moves = buildMoves(rt, stops)
  }
  const show = (position: number) => {
    holdAround(position)
    const goingDown = shownAt === null || position >= shownAt
    const changed = moves
      .map((move) => ({
        move,
        next: clamp((position - move.from) / (move.to - move.from), 0, 1),
      }))
      .filter(({ move, next }) => next !== move.progress)
    // going down a section arrives before it leaves; going up, the other way
    changed.sort(({ move: a }, { move: b }) =>
      a.kind === b.kind ? 0 : (a.kind === 'in') === goingDown ? -1 : 1,
    )
    for (const { move, next } of changed) {
      move.progress = next
      move.timeline.progress(move.kind === 'in' ? Math.max(1e-4, next) : next)
    }
    shownAt = position
  }

  // built again when the layout changes, but not when a phone's address bar comes and goes
  let size = { width: innerWidth, height: innerHeight, page: document.body.offsetHeight }
  let wait = 0
  const rebuild = () => {
    clearTimeout(wait)
    wait = scope.timeout(() => {
      const next = {
        width: innerWidth,
        height: Math.abs(innerHeight - size.height) > 120 ? innerHeight : size.height,
        page: document.body.offsetHeight,
      }
      if (next.width === size.width && next.height === size.height && next.page === size.page)
        return
      size = next
      build()
      show(y)
    }, 120)
  }

  build()
  show(y)
  scope.on(window, 'resize', rebuild)
  scope.resize(rebuild).observe(document.body)

  const follow = (_time: number, elapsed: number) => {
    if (y === scrollY) return
    const gap = Math.abs(scrollY - y)
    const jump = gap > innerHeight * 2.5 || gap < 0.4
    y = jump ? scrollY : y + (scrollY - y) * (1 - Math.exp(-Math.min(elapsed, 50) / 90))
    show(y)
  }
  gsap.ticker.add(follow)
  scope.add(() => {
    gsap.ticker.remove(follow)
    clear()
  })
}
