import { $, context2d } from '../core/dom'
import { clamp, smooth, TAU, easeInOutCubic as ease } from '../core/math'
import type { Runtime } from '../core/runtime'

/** A mote of the crescent: its home on the moon, where it starts, and its own small habits. */
interface Mote {
  hx: number
  hy: number
  sx: number
  sy: number
  s: number
  w: number
  d: number
  j: number
  k: number
}
/** Where the night stands: see `watchAt`. */
interface Watch {
  f: number
  st: number
  pd: number
  m: number
  q: number
  r: number
  D: number
}

const twinkle = (p: Mote, t: number) => 0.62 + 0.38 * Math.sin(t * (1.1 + p.s * 2.2) + p.s * 60)

/**
 * The last watch: Shiva's crescent gathers out of the stars over the partners, sets as you read on, then turns to
 * gold dust that streams behind the temple, gathers there, and comes up as the sun.
 */
export function mountDawn({ scope, raf, res, onQuality, topOf, reducedMotion: RM }: Runtime): void {
  const skyCv = $('#sky')
  const cv = $<HTMLCanvasElement>('#moon'),
    g = context2d(cv),
    pre = $('#predawn'),
    auraEl = $('#aura')
  const ptEl = $('#partners'),
    faqEl = $('#faq'),
    finEl = $('#finale'),
    dawnEl = $('#dawn'),
    templeEl = $('#d-temple'),
    daySky = $('#dawnsky'),
    copyD = $('.dawn-copy', dawnEl)
  const OX = 0.34,
    OY = -0.3,
    OR = 1.06 // the crescent: the unit disc less a shadow disc up and to the right
  const lit = (x: number, y: number) =>
    x * x + y * y <= 1 && (x - OX) ** 2 + (y - OY) ** 2 >= OR * OR
  const small = innerWidth < 720,
    NP = small ? 640 : 1300,
    NE = small ? 34 : 76
  const MID = Math.atan2(-OY, -OX) // the middle of the lit limb; the horns lie about 95 degrees either side
  const P: Mote[] = []
  for (let i = 0; i < NP; i++) {
    const kind = i < NP * 0.2 ? 1 : i < NP * 0.3 ? 2 : 0 // on the outer limb, on the inner edge, or within
    let x = 0,
      y = 0,
      k = 0
    do {
      const a = Math.random() * TAU
      if (kind === 1) {
        x = Math.cos(a) * 0.99
        y = Math.sin(a) * 0.99
      } else if (kind === 2) {
        x = OX + Math.cos(a) * OR * 1.012
        y = OY + Math.sin(a) * OR * 1.012
      } else {
        const r = Math.sqrt(Math.random())
        x = Math.cos(a) * r
        y = Math.sin(a) * r
      }
    } while (!lit(x, y) && ++k < 500)
    let da = Math.atan2(y, x) - MID
    da = Math.atan2(Math.sin(da), Math.cos(da))
    P.push({
      hx: x,
      hy: y,
      sx: Math.random() * 1.1 - 0.05,
      sy: Math.random() * 1.1 - 0.05,
      s: Math.random(),
      w: Math.random(),
      d: clamp((da + 1.7) / 3.4, 0, 1),
      j: Math.random() * 2 - 1,
      k: Math.random() * 2 - 1,
    })
  }
  const E = Array.from({ length: NE }, () => ({
    x: Math.random() * 2 - 1,
    s: Math.random(),
    v: 0.5 + Math.random() * 0.7,
    ph: Math.random() * TAU,
    w: Math.random(),
  }))
  // glow sprites, ivory through to gold
  const IV = [236, 242, 255],
    GO = [255, 212, 138],
    SPR: HTMLCanvasElement[] = []
  for (let k = 0; k < 8; k++) {
    const c = document.createElement('canvas'),
      x = context2d(c),
      u = k / 7,
      rgb = IV.map((v, i) => Math.round(v + (GO[i] - v) * u)).join(',')
    c.width = c.height = 32
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16)
    gr.addColorStop(0, `rgba(${rgb},1)`)
    gr.addColorStop(0.2, `rgba(${rgb},.8)`)
    gr.addColorStop(0.48, `rgba(${rgb},.16)`)
    gr.addColorStop(1, `rgba(${rgb},0)`)
    x.fillStyle = gr
    x.fillRect(0, 0, 32, 32)
    SPR.push(c)
  }
  const body = document.createElement('canvas'),
    bg = context2d(body) // the solid crescent
  const lune = document.createElement('canvas'),
    lx2 = context2d(lune)
  let luneKey = '' // and the same with its glow, kept until its colour changes
  // Once every mote is home they only twinkle. They are then kept in a few small pictures, one of which is painted again
  // each frame: the same moon, for a quarter of the work.
  const homes = Array.from({ length: 4 }, () => {
    const c = document.createElement('canvas')
    return { c, x: context2d(c) }
  })
  let homesKept = false,
    turnOf = 0
  let W = 0,
    H = 0,
    dpr = 1,
    R = 40,
    cx0 = 0,
    cy0 = 0,
    on = false,
    gy: number | null = null,
    last = 0,
    drawn = false,
    copyIn = false,
    styled = false
  const size = () => {
    dpr = res(1.5)
    W = innerWidth
    H = innerHeight
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    R = clamp(W * 0.034, 27, 60)
    cx0 = W - Math.max(W * 0.05, 20) - R * 1.55
    cy0 = (W < 820 ? 64 : 76) + R * 1.9
    body.width = body.height = Math.ceil(R * 2.2 * dpr)
    lune.width = lune.height = Math.ceil(R * 5 * dpr)
    luneKey = ''
    for (const { c } of homes)
      c.width = c.height = Math.ceil((R * 2 + 12 * Math.sqrt(R / 48)) * dpr)
    homesKept = false
  }
  const pinned = () => finEl.offsetHeight > H * 1.5

  // where the night stands at scroll position y
  function watchAt(y: number) {
    const pT = topOf(ptEl),
      qT = topOf(faqEl),
      fT = topOf(finEl)
    if (small)
      cv.style.opacity = Math.max(
        1 - smooth(clamp((y - (pT - H * 0.16)) / (H * 0.14), 0, 1)),
        smooth(clamp(((y - (fT - H)) / H - 0.5) / 0.12, 0, 1)),
      ).toFixed(3) // on a phone it is gone before any words reach it
    const D = (y - (fT - H)) / H // the dawn, in screens: 1 once it fills the screen
    return {
      f: clamp((y - (pT - H * 0.78)) / (H * 0.56), 0, 1), // the stars gather as the partners come up, in clear sky
      st: clamp((y - (pT - H * 0.3)) / Math.max(1, fT - H * 0.45 - (pT - H * 0.3)), 0, 1), // the moon sets as you read on
      pd: clamp((y - (qT - H * 0.8)) / Math.max(1, fT - H * 0.3 - (qT - H * 0.8)), 0, 1), // the first light, from the foot of the sky
      m: clamp((D - 1.06) / 0.95, 0, 1), // and it unwinds into the dawn
      q: pinned() ? smooth(clamp((D - 1.5) / 0.55, 0, 1)) : smooth(clamp((D - 0.4) / 0.4, 0, 1)), // the dust gathers behind the tower
      r: pinned() ? smooth(clamp((D - 1.72) / 1.2, 0, 1)) : smooth(clamp((D - 0.45) / 0.5, 0, 1)), // and rises as the sun
      D,
    }
  }

  function dawnAt(S: Watch) {
    const D = S.D,
      P1 = pinned() && !RM
    const glow = P1 ? smooth(clamp((D - 0.3) / 0.6, 0, 1)) : 1,
      sun = P1 ? S.r : 1,
      rays = sun
    const air = P1 ? smooth(clamp((D - 1.5) / 1.35, 0, 1)) : smooth(clamp((D - 0.3) / 0.5, 0, 1))
    daySky.style.opacity = air.toFixed(3)
    daySky.style.visibility = air > 0 ? 'visible' : 'hidden'
    dawnEl.style.setProperty('--glow', glow.toFixed(3))
    dawnEl.style.setProperty('--sun', sun.toFixed(3))
    dawnEl.style.setProperty('--rays', rays.toFixed(3))
    // the stars go out as the sun comes up, and the night's blue thins
    const day = smooth(clamp((D - (P1 ? 1.5 : 0.3)) / 1.2, 0, 1))
    if (D > 0) {
      skyCv.style.opacity = (1 - 0.85 * day).toFixed(3)
      auraEl.style.opacity = (1 - 0.45 * day).toFixed(3)
      styled = true
    } else if (styled) {
      skyCv.style.opacity = ''
      auraEl.style.opacity = ''
      styled = false
    }
    pre.style.opacity = S.pd ? S.pd.toFixed(3) : ''
    // the words arrive as the dawn rises into the screen, and leave if you turn back
    if (!copyIn && (D > 0.42 || !P1)) {
      copyIn = true
      copyD.classList.add('in')
    } else if (copyIn && P1 && D < 0.2) {
      copyIn = false
      copyD.classList.remove('in')
    }
    return sun
  }

  // the sun: behind the tower at first, then over its golden pots
  function sunAt(S: Watch) {
    const T = templeEl.getBoundingClientRect(),
      h = T.height
    return {
      x: T.left + T.width / 2,
      y: T.top + h * (0.34 - 0.13 * S.r),
      r: h * (0.165 + 0.01 * S.r),
    }
  }
  function paintSun(S: Watch) {
    if (S.q < 0.004) return
    const { x, y, r } = sunAt(S),
      a = S.q,
      k = S.r,
      big = r * (4.2 + 2.2 * k),
      put = (R1: number, stops: [at: number, colour: string, opacity: number][]) => {
        const q = g.createRadialGradient(x, y, 0, x, y, R1)
        for (const [at, c, o] of stops) q.addColorStop(at, `rgba(${c},${(o * a).toFixed(3)})`)
        g.fillStyle = q
        g.fillRect(x - R1, y - R1, R1 * 2, R1 * 2)
      }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'lighter'
    put(big, [
      [0, '255,196,110', 0.62],
      [0.18, '255,166,84', 0.4],
      [0.45, '244,120,72', 0.15],
      [1, '230,96,70', 0],
    ])
    g.globalCompositeOperation = 'source-over'
    put(r * 1.12, [
      [0, '255,253,238', 1],
      [0.52, '255,244,204', 1],
      [0.8, '255,222,140', 1],
      [0.875, '255,200,104', 0.96],
      [0.92, '255,178,84', 0.42],
      [1, '255,160,74', 0],
    ])
  }
  /** The motes at rest in the crescent, whose centre is at (cx, cy). */
  function paintHomes(cx: number, cy: number, t: number, kR: number, sprite: HTMLCanvasElement) {
    const side = homes[0].c.width / dpr
    homes.forEach(({ c, x }, n) => {
      if (homesKept && n !== turnOf) return
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.globalCompositeOperation = 'source-over'
      x.clearRect(0, 0, c.width, c.height)
      x.setTransform(dpr, 0, 0, dpr, c.width / 2, c.height / 2)
      x.globalCompositeOperation = 'lighter'
      for (let i = n; i < P.length; i += homes.length) {
        const p = P[i],
          sz = (2.4 + 2 * p.w) * kR
        x.globalAlpha = 0.74 * 0.45 * twinkle(p, t)
        x.drawImage(sprite, p.hx * R - sz, p.hy * R - sz, sz * 2, sz * 2)
      }
    })
    homesKept = true
    turnOf = (turnOf + 1) % homes.length
    g.globalAlpha = 1
    for (const { c } of homes) g.drawImage(c, cx - side / 2, cy - side / 2, side, side)
  }
  function paintNight(S: Watch, t: number, sun: number) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    const { f, st, m } = S,
      es = smooth(st)
    const cx = cx0 - R * (small ? 0.3 : 0.25) * es,
      cy = cy0 + H * (small ? (S.D > 0.3 ? 0.265 : 0.035) : 0.11) * es // it goes down the sky a little as you read
    const warm = Math.min(1, es * 0.5 + m * 0.5),
      col = IV.map((v, i) => Math.round(v + (GO[i] - v) * warm)).join(',')
    const F = RM
      ? m < 1
        ? 1
        : 0
      : smooth(clamp((f - 0.5) / 0.5, 0, 1)) * (1 - smooth(clamp(m / 0.4, 0, 1))) // the solid moon
    if (F > 0.003) {
      const hr = R * 4.6,
        hg = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, hr)
      hg.addColorStop(0, `rgba(${col},${(0.15 * F).toFixed(3)})`)
      hg.addColorStop(0.34, `rgba(${col},${(0.045 * F).toFixed(3)})`)
      hg.addColorStop(1, `rgba(${col},0)`)
      g.fillStyle = hg
      g.fillRect(cx - hr, cy - hr, hr * 2, hr * 2)
      g.fillStyle = `rgba(120,140,205,${(0.07 * F).toFixed(3)})`
      g.beginPath()
      g.arc(cx, cy, R, 0, TAU)
      g.fill() // the dark of the moon, faintly there
      const L = lune.width
      if (luneKey !== col) {
        luneKey = col
        const B = body.width,
          c = B / 2,
          r = R * dpr
        bg.setTransform(1, 0, 0, 1, 0, 0)
        bg.clearRect(0, 0, B, B)
        bg.globalCompositeOperation = 'source-over'
        const lg = bg.createLinearGradient(c - r, c + r, c + r * 0.5, c - r * 0.5)
        lg.addColorStop(0, 'rgb(255,252,242)')
        lg.addColorStop(1, `rgb(${col})`)
        bg.fillStyle = lg
        bg.beginPath()
        bg.arc(c, c, r, 0, TAU)
        bg.fill()
        bg.globalCompositeOperation = 'destination-out'
        bg.beginPath()
        bg.arc(c + OX * r, c + OY * r, OR * r, 0, TAU)
        bg.fill()
        lx2.clearRect(0, 0, L, L)
        lx2.shadowColor = `rgba(${col},.85)`
        lx2.shadowBlur = R * 0.55 * dpr
        lx2.drawImage(body, (L - B) / 2, (L - B) / 2)
      }
      g.globalAlpha = Math.pow(F, 1.4)
      g.drawImage(lune, cx - L / dpr / 2, cy - L / dpr / 2, L / dpr, L / dpr)
      g.globalAlpha = 1
    }
    if (RM) return
    paintSun(S)
    g.globalCompositeOperation = 'lighter'
    const su = sunAt(S),
      ax = su.x,
      ay = su.y,
      kR = Math.sqrt(R / 48)
    const appear = smooth(clamp(f / 0.18, 0, 1))
    const atHome = f === 1 && m === 0
    if (atHome) paintHomes(cx, cy, t, kR, SPR[Math.round(warm * 7)])
    else homesKept = false
    for (const p of atHome ? [] : P) {
      const hx = cx + p.hx * R,
        hy = cy + p.hy * R
      const fi = clamp((f - p.s * 0.45) / 0.55, 0, 1),
        e = ease(fi)
      const sx = p.sx * W,
        sy = p.sy * H,
        dx = hx - sx,
        dy = hy - sy,
        sw = Math.sin(Math.PI * e) * 0.22 * p.j
      let x = sx + dx * e - dy * sw,
        y = sy + dy * e + dx * sw // a gentle swirl on the way in
      const tw = twinkle(p, t)
      let a =
          appear *
          (0.34 + 0.4 * e + 0.35 * Math.sin(Math.PI * e)) *
          (1 - 0.55 * F) *
          (e < 1 ? 1 : tw),
        sz = (2.4 + 2 * p.w) * kR * (1.5 - 0.5 * e),
        ci = Math.round(warm * 7)
      if (m > 0) {
        const mi = clamp((m - p.d * 0.5) / 0.5, 0, 1)
        if (mi > 0) {
          const e2 = ease(mi),
            u = 1 - e2
          // from its place in the crescent, a long fall out to the left and down, into the horizon behind the gate
          const turn = t * 0.5 + p.w * TAU,
            far = Math.sqrt(p.s) * su.r * 1.15,
            tx = ax + Math.cos(turn) * far,
            ty = ay + Math.sin(turn) * far // round the place where the sun forms
          const c1x = hx - W * 0.2 - R * 2 + p.k * R * 1.4,
            c1y = hy + H * 0.04 + p.j * R
          const c2x = tx + W * 0.16 + p.k * R * 2,
            c2y = ty - H * 0.34 + p.j * R
          x = u * u * u * hx + 3 * u * u * e2 * c1x + 3 * u * e2 * e2 * c2x + e2 * e2 * e2 * tx
          y = u * u * u * hy + 3 * u * u * e2 * c1y + 3 * u * e2 * e2 * c2y + e2 * e2 * e2 * ty
          a = (0.5 + 0.45 * (1 - F)) * (1 - S.r) * (0.75 + 0.25 * tw)
          sz *= 1 + Math.sin(Math.PI * e2) * 0.7
          ci = Math.min(7, Math.round(warm * 7 + e2 * 4))
        }
      }
      if (a < 0.01) continue
      g.globalAlpha = Math.min(1, a)
      g.drawImage(SPR[ci], x - sz, y - sz, sz * 2, sz * 2)
    }
    // once the sun is up: embers of the aarti, rising from behind the temple into the morning
    if (sun > 0.02)
      for (const e of E) {
        const life = (t * 0.045 * e.v + e.s) % 1,
          x = ax + e.x * W * 0.3 + Math.sin(t * 0.5 + e.ph) * 18 * life,
          y = ay + su.r * 0.6 - life * H * 0.5
        const a = sun * Math.sin(Math.PI * life) * (0.35 + 0.3 * e.w),
          sz = (2.2 + 2.4 * e.w) * kR
        g.globalAlpha = a
        g.drawImage(SPR[7], x - sz, y - sz, sz * 2, sz * 2)
      }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }

  function watchFrame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    gy = gy == null ? scrollY : gy + (scrollY - gy) * (1 - Math.exp(-dt * 5))
    if (Math.abs(scrollY - gy) < 0.3) gy = scrollY
    const S = watchAt(gy),
      sun = dawnAt(S)
    if (S.f > 0 && (S.m < 1 || sun > 0.02)) {
      paintNight(S, now / 1000, sun)
      drawn = true
    } else if (drawn) {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, cv.width, cv.height)
      drawn = false
    }
    if (on) raf(watchFrame)
  }
  // reduced motion: the crescent simply hangs over the partners and the questions, and the dawn is already up
  const still = () => {
    const S = watchAt(scrollY)
    S.f = S.f > 0.5 ? 1 : 0
    S.m = S.D > 0.5 ? 1 : 0
    daySky.style.opacity = S.D > 0.5 ? '1' : '0'
    daySky.style.visibility = S.D > 0.5 ? 'visible' : 'hidden'
    if (S.D > 0.5) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      paintSun(S)
      drawn = true
    } else if (S.f && S.m < 1) {
      paintNight(S, 0, 0)
      drawn = true
    } else if (drawn) {
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, cv.width, cv.height)
      drawn = false
    }
  }
  size()
  onQuality.push(size)
  scope.on(window, 'resize', () => {
    size()
    if (RM) still()
  })
  if (RM) {
    scope.on(window, 'scroll', () => raf(still), { passive: true })
    still()
  } else {
    const near = new Set<Element>(),
      io = scope.intersection(
        (es) => {
          for (const e of es) {
            if (e.isIntersecting) near.add(e.target)
            else near.delete(e.target)
          }
          if (near.size && !on) {
            on = true
            last = performance.now()
            raf(watchFrame)
          }
          if (!near.size && on) {
            // gone back up the page: put the night back as it was
            on = false
            gy = null
            g.setTransform(1, 0, 0, 1, 0, 0)
            g.clearRect(0, 0, cv.width, cv.height)
            drawn = false
            skyCv.style.opacity = ''
            auraEl.style.opacity = ''
            pre.style.opacity = ''
            styled = false
          }
        },
        { rootMargin: '0px 0px 110% 0px' },
      )
    ;[ptEl, faqEl, finEl].forEach((el) => io.observe(el))
  }
}
