import { $, $$, context2d } from '../core/dom'
import { clamp } from '../core/math'
import type { Runtime } from '../core/runtime'
import { bump, WAVES } from './waves'

export interface ProgrammeScene {
  eventAt: (index: number) => number
  count: number
}
interface Point {
  x: number
  y: number
}

/** Programme: the moon goes from 6 PM to 6 AM. Drag it, tap an event, or scroll through it; the sky and the wave of light follow. */
export function mountProgramme({ scope, raf, topOf, reducedMotion: RM }: Runtime): ProgrammeScene {
  // the scroll position at which each event of the programme rests
  const nightNarrow = matchMedia('(max-width:820px),(max-aspect-ratio:9/10)'),
    eventStep = () => innerHeight * (nightNarrow.matches ? 0.3 : 0.26),
    eventAt = (i: number) => topOf($('#night')) + innerHeight * 0.18 + i * eventStep()
  const nightEl = $('#night'),
    stage = $('.night-stage', nightEl),
    head = $('.night-head', nightEl),
    path = $('.nt-path', nightEl),
    moon = $('.nt-moon', nightEl),
    now = $('.nt-now', nightEl)
  const [base, lit] = $$<SVGPathElement>('.nt-line path', nightEl),
    sky = $$('.nt-sky i', nightEl),
    cv = $<HTMLCanvasElement>('.nt-wave', nightEl),
    cx = context2d(cv),
    face = $<SVGSVGElement>('svg', moon)
  const items = $$('#events > li').map((li) => ({
    li,
    b: $('button', li),
    ic: $<SVGSVGElement>('.nt-ic svg', li),
    t: $('time', li).textContent ?? '',
    n: $('b', li).textContent ?? '',
    s: $('small', li).textContent ?? '',
  }))
  const N = items.length,
    narrow = nightNarrow
  let pts: Point[] = [],
    pos = 0,
    goal = 0,
    cur = -1,
    held = false,
    on = false,
    last = 0,
    W = 0,
    H = 0,
    tall = false,
    mx = -1,
    curve: ((u: number) => Point) | null = null,
    pan = 0
  function measure() {
    // where each event stands: along an arc, or down the side on a phone
    tall = narrow.matches
    const w = path.clientWidth,
      h = path.clientHeight
    if (tall) {
      for (const o of items) o.li.style.transform = ''
      pts = items.map((o) => ({ x: 28, y: o.li.offsetTop + 29 }))
      curve = null
    } else {
      const edge = Math.min(innerWidth * 0.052, 84),
        rise = h - 128
      const arc = (u: number): Point => ({
        x: edge + (w - 2 * edge) * u,
        y: rise * Math.pow(2 * u - 1, 2),
      })
      curve = arc
      pts = items.map((o, i) => {
        const p = arc(i / (N - 1))
        o.li.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`
        return p
      })
    }
    const q = Array.from({ length: 81 }, (_, k) => at((k / 80) * (N - 1))),
      d = 'M' + q.map((p) => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L')
    base.setAttribute('d', d)
    lit.setAttribute('d', d)
    const r = Math.min(devicePixelRatio || 1, 1.5)
    W = cv.clientWidth
    H = cv.clientHeight
    if (cv.width !== Math.round(W * r)) cv.width = Math.round(W * r)
    if (cv.height !== Math.round(H * r)) cv.height = Math.round(H * r)
    cx.setTransform(r, 0, 0, r, 0, 0)
  }
  function at(p: number): Point {
    if (curve) return curve(clamp(p, 0, N - 1) / (N - 1))
    const i = Math.min(N - 2, Math.max(0, Math.floor(p))),
      f = clamp(p - i, 0, 1),
      a = pts[i],
      b = pts[i + 1]
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }
  }
  function place() {
    if (tall)
      pts.forEach((p, i) => {
        p.y = items[i].li.offsetTop + 29
      })
    const p = at(pos)
    moon.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`
    if (!tall) {
      const n = Math.max(1, Math.round((pos / (N - 1)) * 80)),
        q = Array.from({ length: n + 1 }, (_, k) => at((pos * k) / n))
      lit.setAttribute('d', 'M' + q.map((v) => v.x.toFixed(1) + ' ' + v.y.toFixed(1)).join('L'))
    } else {
      // on a phone the way is a straight line down the side
      lit.setAttribute('d', `M${pts[0].x} ${pts[0].y}L${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      base.setAttribute('d', `M${pts[0].x} ${pts[0].y}L${pts[N - 1].x} ${pts[N - 1].y}`)
    }
    const u = pos / (N - 1)
    sky[0].style.opacity = clamp(1 - u * 2.6, 0, 1).toFixed(3)
    sky[1].style.opacity = clamp(1 - Math.abs(u - 0.55) * 2.4, 0, 1).toFixed(3)
    sky[2].style.opacity = clamp((u - 0.72) / 0.28, 0, 1).toFixed(3)
    const k = Math.round(pos)
    face.style.opacity = Math.abs(pos - k) < 0.3 ? '' : '0'
    if (k !== cur) {
      cur = k
      const o = items[k]
      items.forEach((e, i) => {
        e.li.classList.toggle('on', i === k)
        e.li.classList.toggle('lit', i <= k)
        if (i === k) e.b.setAttribute('aria-current', 'true')
        else e.b.removeAttribute('aria-current')
      })
      face.innerHTML = o.ic.innerHTML
      const [t, h3, p2] = $$(':scope > *', now)
      t.textContent = o.t
      h3.textContent = o.n
      p2.textContent = o.s
      now.classList.remove('new')
      void now.offsetWidth
      now.classList.add('new')
      moon.setAttribute('aria-valuenow', String(k + 1))
      moon.setAttribute('aria-valuetext', o.t + ', ' + o.n)
    }
  }
  const touched = () => {
    stage.classList.add('touched')
    now.setAttribute('aria-live', 'polite')
  }
  const go = (i: number) => {
    goal = clamp(i, 0, N - 1)
    touched()
    if (RM) {
      pos = goal
      place()
    } else scrollTo({ top: Math.round(eventAt(goal)), behavior: 'instant' })
  } // the page keeps step with the moon
  const byScroll = () => clamp((scrollY - eventAt(0)) / eventStep(), 0, N - 1)
  items.forEach((o, i) => scope.on(o.b, 'click', () => go(i)))
  scope.on(moon, 'keydown', (e) => {
    const d = (
      { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>
    )[e.key]
    if (d) {
      e.preventDefault()
      go(Math.round(goal) + d)
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      go(e.key === 'Home' ? 0 : N - 1)
    }
  })
  const follow = (e: PointerEvent) => {
    // the finger's place along the way
    const r = path.getBoundingClientRect(),
      v = tall ? e.clientY - r.top : e.clientX - r.left,
      key = tall ? ('y' as const) : ('x' as const)
    let i = 0
    while (i < N - 2 && v > pts[i + 1][key]) i++
    goal = clamp(i + (v - pts[i][key]) / (pts[i + 1][key] - pts[i][key]), 0, N - 1)
    touched()
    if (RM) {
      pos = goal
      place()
    }
  }
  scope.on(moon, 'pointerdown', (e) => {
    held = true
    moon.classList.add('held')
    moon.setPointerCapture(e.pointerId)
    touched()
  })
  scope.on(moon, 'pointermove', (e) => {
    if (held) follow(e)
  })
  for (const n of ['pointerup', 'pointercancel'] as const)
    scope.on(moon, n, () => {
      if (held) {
        held = false
        moon.classList.remove('held')
        go(Math.round(goal))
      }
    })
  scope.on(
    stage,
    'pointermove',
    (e) => {
      mx = e.clientX
    },
    { passive: true },
  )
  scope.on(stage, 'pointerleave', () => {
    mx = -1
  })
  // the wave: a line of light that moves the way each part of the night sounds
  const bars: number[] = []
  function wave(t: number, dt: number) {
    const gap = tall ? 7 : 11,
      n = Math.ceil(W / gap),
      f = WAVES[Math.max(0, cur)] || WAVES[0],
      e = 1 - Math.exp(-dt * 5)
    while (bars.length < n) bars.push(0)
    cx.clearRect(0, 0, W, H)
    const g = cx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, 'rgba(255,226,160,.85)')
    g.addColorStop(0.6, 'rgba(240,176,84,.5)')
    g.addColorStop(1, 'rgba(200,110,60,.05)')
    cx.strokeStyle = g
    cx.lineWidth = tall ? 2 : 3
    cx.lineCap = 'round'
    cx.beginPath()
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * gap,
        u = x / W
      bars[i] += (clamp(f(u, t) + (mx < 0 ? 0 : 0.3 * bump(x, mx, 70)), 0.04, 1) - bars[i]) * e
      cx.moveTo(x, H - 2)
      cx.lineTo(x, H - 4 - bars[i] * (H - 12) * 0.86)
    }
    cx.stroke()
  }
  function frame(t: number) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0)
    last = t
    const inn = stage.classList.contains('in')
    if (Math.abs(goal - pos) > 0.0008) {
      pos += (goal - pos) * (1 - Math.exp(-dt * (held ? 16 : 8)))
      if (Math.abs(goal - pos) < 0.001) pos = goal
      place()
    } else if (tall) place()
    if (!held) {
      const over = Math.max(0, stage.offsetHeight - innerHeight),
        y = -Math.round((over * pos) / (N - 1))
      if (y !== pan) {
        pan = y
        stage.style.top = y + 'px'
      }
    } // on a small screen the list moves up with the moon
    if (inn) wave(t / 1000, dt)
    if (on) raf(frame)
  }
  measure()
  place()
  scope.on(window, 'resize', () => {
    measure()
    place()
  })
  if (document.fonts)
    document.fonts.ready.then(() => {
      measure()
      place()
    })
  if (RM) wave(1, 1)
  else {
    scope
      .intersection((es) => {
        const v = es[0].isIntersecting
        if (v && !on) {
          on = true
          measure()
          place()
          raf(frame)
        }
        on = v
      })
      .observe(nightEl)
    const look = () => {
      const x = (scrollY - topOf(nightEl)) / innerHeight,
        v = x > (stage.classList.contains('in') ? -0.95 : -0.8)
      if (v !== stage.classList.contains('in')) {
        stage.classList.toggle('in', v)
        head.classList.toggle('in', v)
        if (v) {
          pos = goal = byScroll()
          place()
        }
      }
      if (!held) goal = byScroll()
    }
    scope.on(window, 'scroll', look, { passive: true })
    scope.on(window, 'resize', look)
    look()
  }
  return { eventAt, count: N }
}
