import { $, $$ } from '../core/dom'
import { clamp, smooth, easeOutCubic as easeOut } from '../core/math'
import type { Runtime } from '../core/runtime'
import { createLivePictures } from './livePictures'
import type { Ways, WaysPosition } from './position'
/** What you can do there: Shiva at the centre, and the night around Him changing with each. */
export function mountWays(rt: Runtime, { el: waysEl, items: wayItems, goWay, waysAt }: Ways): void {
  const { scope, raf, reducedMotion: RM } = rt
  const deva = $('.deva', waysEl),
    pics = $$<HTMLImageElement>('img', deva)
  const sky = $$('.ways-sky i', waysEl),
    headW = $('.ways-head', waysEl),
    side = $('.ways-side', waysEl),
    beads = $$('.ways-beads i', waysEl)
  const stageW = $('.ways-stage', waysEl)
  // the world around Him in each: gold glow, stage light, midnight blue, violet, sunrise | His warmth, His coolness, His brightness
  const MOOD = [
    [1, 0.12, 0, 0.3, 0, 0.3, 0, 1], // pattimandram
    [1, 0.12, 0, 0, 0.08, 0.5, 0, 1.02], // bhajan jamming: amber
    [1, 0.12, 0, 0.25, 0, 0.35, 0, 1.02], // spiritual discourse: the open scripture
    [1, 0.12, 0, 0.2, 0.06, 0.5, 0, 1.02], // Vedic chanting
    [1, 0.12, 0.2, 0, 0.32, 0.5, 0, 1.02], // Ganga Aarti
  ]
  const live = RM ? null : createLivePictures(rt, stageW, deva, pics)
  // the five dots: each takes you to its picture
  const names = $$('.ways-beads button', waysEl),
    ringW = $('.ways-ring', waysEl)
  names.forEach((button, i) => scope.on(button, 'click', () => goWay(i)))
  scope.on(deva, 'click', () => {
    const W = waysAt(scrollY)
    goWay((Math.round(W.exp) + 1) % pics.length)
  }) // a tap on the picture brings the next
  let g: number | null = null,
    last = 0,
    on = false,
    lastKey = '',
    act = -2,
    headIn = false,
    sideIn = false
  function show(W: WaysPosition) {
    const a = MOOD[W.i],
      b = MOOD[W.j],
      m = a.map((v, k) => v + (b[k] - v) * W.f)
    const vis = smooth(clamp((W.w - 0.1) / 0.6, 0, 1))
    sky.forEach((l, k) => {
      l.style.opacity = (m[k] * vis).toFixed(3)
    })
    const go = 1 - smooth(clamp(W.f / 0.42, 0, 1)),
      come = smooth(clamp((W.f - 0.44) / 0.56, 0, 1))
    pics.forEach((p, j) => {
      // each picture melts into light, and the light draws the next (the light itself: in the shader)
      const o = j === W.i ? go : j === W.j ? come : 0,
        d = j === W.i ? W.f : W.f - 1
      p.style.opacity = o.toFixed(3)
      if (o) p.style.transform = `scale(${(1.03 + d * 0.03).toFixed(4)})`
    })
    deva.style.opacity = ringW.style.opacity = W.img.toFixed(3)
    deva.style.transform = `scale(${(1.045 - 0.045 * easeOut(W.img) + (0.035 * W.exp) / 3).toFixed(4)})` // settles as He arrives, then draws slowly closer through the night
    const k = W.w > 0.62 ? (W.f < 0.4 ? W.i : W.j) : -1
    if (k !== act) {
      act = k
      wayItems.forEach((li, j) => {
        li.classList.toggle('on', j === k)
        li.classList.toggle('was', k >= 0 && j < k)
      })
      names.forEach((b, j) => {
        if (j === k) b.setAttribute('aria-current', 'true')
        else b.removeAttribute('aria-current')
      })
      beads.forEach((bd, j) => {
        bd.classList.toggle('on', j === k)
        bd.classList.toggle('was', j < k)
      })
    }
    if (W.w > 0.4 !== headIn && (W.w > 0.4 || W.w < 0.2)) {
      headIn = W.w > 0.4
      headW.classList.toggle('in', headIn)
    }
    if (W.w > 0.6 !== sideIn && (W.w > 0.6 || W.w < 0.4)) {
      sideIn = W.w > 0.6
      side.classList.toggle('in', sideIn)
    }
    // leaving: the foot of the scene thins into the night before it lifts away, so the dawn never ends in an edge
    const wo = W.words > 0 ? (1 - W.words).toFixed(3) : ''
    headW.style.opacity = wo
    for (const el of $$(':scope > *', side)) el.style.opacity = wo
    const o = W.out,
      mk =
        o > 0
          ? `linear-gradient(180deg,#000 ${(100 - 72 * o).toFixed(1)}%,transparent ${(100 - 4 * o).toFixed(1)}%)`
          : ''
    stageW.style.opacity = o > 0 ? (1 - o).toFixed(3) : ''
    stageW.style.webkitMaskImage = mk
    stageW.style.maskImage = mk
  }
  if (!RM) {
    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      g = g == null ? scrollY : g + (scrollY - g) * (1 - Math.exp(-dt * 4))
      if (Math.abs(scrollY - g) < 0.3) g = scrollY
      const W = waysAt(g),
        key = W.w.toFixed(4) + W.exp.toFixed(4)
      if (key !== lastKey) {
        lastKey = key
        show(W)
      }
      if (live) live.draw(W, now, dt)
      if (on) raf(frame)
    }
    scope
      .intersection(
        (es) => {
          const v = es[0].isIntersecting
          if (v && live) live.load()
          if (v && !on) {
            on = true
            raf(frame)
          }
          on = v
        },
        { rootMargin: '0px 0px 100% 0px' },
      )
      .observe(waysEl)
    scope.on(window, 'resize', () => {
      lastKey = ''
    })
  }
}
