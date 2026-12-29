import { $ } from '../core/dom'
import { clamp, ramp, smooth, easeInOutCubic as ease } from '../core/math'
import type { Runtime } from '../core/runtime'
import type { Dust } from './dust'
import { createFrameStore } from './frameStore'
import { createPainter, type Push } from './painter'
import { createWords } from './words'
import { F1, filmAt, N, Q0 } from './film'

/** The opening film: scroll drives the frames, the words, and the push into the trishula. */
export function mountHero(rt: Runtime) {
  const { scope, raf, topOf, pinH, onQuality, pointer, reducedMotion: RM } = rt
  const pin = $('#pin'),
    nav = $('#nav'),
    cv = $<HTMLCanvasElement>('#frames')
  const store = createFrameStore(rt),
    painter = createPainter(rt, cv, store),
    words = createWords(nav)
  onQuality.push(painter.sizeFrames)
  let push: Push = { e: 0, veil: 0, fade: 0 },
    lastIdx = -1
  const prog = $('#prog'),
    cue = $('#cue'),
    lampEl = $('#lamp'),
    copyEl = $('.copy'),
    dustEl = $('#dust'),
    progBar = $('.prog'),
    stageEl = $('.stage')
  function progress() {
    const r = pin.getBoundingClientRect(),
      total = r.height - innerHeight
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0
  }
  const t0 = performance.now()
  let qs = 0,
    copyGone = false,
    cur = 0,
    last = t0,
    mx = 0,
    my = 0,
    lx = 0,
    ly = 0,
    dust: Dust | null = null,
    running = true
  scope.on(
    window,
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      pointer.active = true
      lampEl.classList.add('on')
      pointer.x = (e.clientX / innerWidth) * 2 - 1
      pointer.y = -((e.clientY / innerHeight) * 2 - 1)
    },
    { passive: true },
  )

  function loop(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const p = RM ? 0 : progress()
    const target = filmAt(p)
    cur += (target - cur) * (1 - Math.exp(-dt * 7))
    if (Math.abs(target - cur) < 0.01) cur = target

    // the push into the trishula: the words leave, the camera moves in, the rest sinks into the night, the picture lets go
    const qt = RM ? 0 : clamp((p - Q0) / (1 - Q0), 0, 1)
    qs += (qt - qs) * (1 - Math.exp(-dt * 4))
    if (Math.abs(qt - qs) < 1e-4) qs = qt
    const pe = qs < 0.85 ? ease(qs / 0.85) : 1,
      veil = smooth(clamp((qs - 0.08) / 0.5, 0, 1)),
      fade = smooth(clamp((Math.max(qs, qt - 0.08) - 0.6) / 0.3, 0, 1)) // done before the stage scrolls, however fast you go
    if (pe !== push.e || veil !== push.veil || fade !== push.fade) {
      push = { e: pe, veil, fade }
      store.state.dirty = true
    }
    const out = smooth(clamp(qs / 0.22, 0, 1))
    copyEl.style.opacity = (1 - out).toFixed(3)
    copyEl.style.transform = out ? `translateY(${(-out * 24).toFixed(1)}px)` : ''
    if (out > 0.98 !== copyGone) {
      copyGone = !copyGone
      copyEl.inert = copyGone
      copyEl.style.pointerEvents = copyGone ? 'none' : ''
    }
    const quiet = ramp(cur, 78, 98) // no motes and no lamp once He sits among the stars
    dustEl.style.opacity = quiet || veil ? ((1 - veil) * (1 - quiet)).toFixed(3) : ''
    stageEl.style.opacity = fade ? (1 - fade).toFixed(3) : '' // the film lets go, and the night sky behind it shows through
    stageEl.style.visibility = fade >= 1 ? 'hidden' : ''
    const pg = p > F1 ? smooth(clamp((p - F1) / (Q0 - F1), 0, 1)) : 0 // the progress line bows out when the film ends, before the frame darkens
    progBar.style.opacity = pg ? (1 - pg).toFixed(3) : ''
    progBar.style.visibility = pg >= 1 ? 'hidden' : ''
    lampEl.style.opacity = qs > 0.02 || quiet > 0.02 ? '0' : ''

    const idx = Math.round((cur / (N - 1)) * (store.SET.n - 1))
    if (idx !== lastIdx) store.around(idx)
    if (idx !== lastIdx || store.state.dirty) {
      store.state.dirty = false
      painter.draw(idx, push)
      lastIdx = idx
    }
    if (!RM) words.stages(cur)

    const k = 1 - Math.exp(-dt * 2.6)
    mx += (pointer.x - mx) * k
    my += (pointer.y - my) * k
    const breath = !RM && cur < 1 ? Math.sin((now - t0) / 2600) * 0.007 : 0
    if (pointer.active) {
      lx += (pointer.x - lx) * (1 - Math.exp(-dt * 6))
      ly += (pointer.y - ly) * (1 - Math.exp(-dt * 6))
      lampEl.style.transform = `translate3d(${(((lx + 1) / 2) * innerWidth).toFixed(1)}px,${(((1 - ly) / 2) * innerHeight).toFixed(1)}px,0)`
    }
    const still = 1 - pe // the parallax settles as the camera pushes in
    cv.style.transform = `translate3d(${(-mx * 14 * still).toFixed(2)}px,${(my * 10 * still).toFixed(2)}px,0) scale(${(1 + (0.05 + breath) * still).toFixed(4)})`

    prog.style.transform = `scaleX(${p.toFixed(4)})`
    cue.style.opacity = p > 0.012 ? '0' : ''
    if (dust && veil < 1 && quiet < 1) dust.render(now / 1000, cur / (N - 1), mx, my)
    if (running) raf(loop)
  }

  function onScroll() {
    nav.classList.toggle('solid', scrollY > topOf(pin) + pinH() - innerHeight - 40)
  }
  scope.on(window, 'scroll', onScroll, { passive: true })
  scope.on(document.documentElement, 'mouseleave', () => lampEl.classList.remove('on'))
  scope.on(document.documentElement, 'mouseenter', () => {
    if (pointer.active) lampEl.classList.add('on')
  })
  scope.on(window, 'resize', () => {
    painter.sizeFrames()
    dust?.resize()
    words.reset()
    onScroll()
  })
  scope
    .intersection((es) => {
      const vis = es[0].isIntersecting
      if (vis && !running) {
        running = true
        last = performance.now()
        raf(loop)
      }
      running = vis
    })
    .observe(pin)

  painter.sizeFrames()
  onScroll()
  raf(loop)

  import('./dust')
    .then(({ createDust }) => {
      if (scope.active) dust = createDust(rt, $<HTMLCanvasElement>('#dust'))
    })
    .catch(() => {
      dustEl.style.display = 'none'
    }) // the shot stands without it

  return { store }
}
