import { $, $$, context2d } from '../core/dom'
import { TAU } from '../core/math'
import type { Runtime } from '../core/runtime'

interface Mote {
  x: number
  y: number
  z: number
  r: number
  s: number
  c: string
}

/** Behind everything after the film: black, with a few slow motes of light. */
export function mountSky({
  scope,
  raf,
  res,
  onQuality,
  topOf,
  pinH,
  reducedMotion: RM,
}: Runtime): void {
  const skyCv = $<HTMLCanvasElement>('#sky'),
    pin = $('#pin')
  const g = context2d(skyCv),
    motes: Mote[] = []
  const M = innerWidth < 720 ? 55 : 130 // minimal: a scatter, not a starfield
  for (let i = 0; i < M; i++)
    motes.push({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + Math.random() * 0.75, // z: nearer motes are bigger, brighter and move more
      r: 0.5 + Math.random() ** 3 * 1.4,
      s: Math.random(),
      c: Math.random() < 0.06 ? '255,90,74' : Math.random() < 0.35 ? '158,194,255' : '226,234,255',
    })
  let W = 0,
    H = 0,
    dpr = 1,
    on = false
  const near = new Set<Element>()
  const size = () => {
    dpr = res(1.5)
    W = innerWidth
    H = innerHeight
    skyCv.width = Math.round(W * dpr)
    skyCv.height = Math.round(H * dpr)
  }
  let lastS = 0
  onQuality.push(() => size())
  function frame(now: number) {
    const covered = scrollY < topOf(pin) + (pinH() - innerHeight) * 0.85 // the film is opaque until it lets go
    if (!RM && on && (covered || now - lastS < 28)) {
      raf(frame)
      return
    }
    lastS = now
    const t = RM ? 0 : now / 1000,
      sy = scrollY
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, W, H)
    for (const m of motes) {
      const x = ((m.x + Math.sin(t * 0.04 + m.s * 40) * 0.012) % 1) * W
      const y = (((m.y * H - t * (3 + 7 * m.z) - sy * 0.08 * m.z) % H) + H) % H // rising slowly, and a little with the scroll
      const a = (0.18 + 0.5 * m.z) * (0.55 + 0.45 * Math.sin(t * (0.5 + m.s) + m.s * 60))
      const r = m.r * (0.6 + 0.6 * m.z)
      g.fillStyle = `rgba(${m.c},${(a * 0.12).toFixed(3)})`
      g.beginPath()
      g.arc(x, y, r * 4, 0, TAU)
      g.fill() // a faint halo
      g.fillStyle = `rgba(${m.c},${a.toFixed(3)})`
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.fill()
    }
    if (on && !RM) raf(frame)
  }
  size()
  scope.on(window, 'resize', () => {
    size()
    if (RM || !on) frame(performance.now())
  })
  // only runs while a section after the film is on screen or close to it
  const io = scope.intersection(
    (es) => {
      for (const e of es) {
        if (e.isIntersecting) near.add(e.target)
        else near.delete(e.target)
      }
      if (near.size && !on) {
        on = true
        skyCv.classList.add('on')
        raf(frame)
      }
      on = near.size > 0
    },
    { rootMargin: '0px 0px 120% 0px' },
  )
  $$('main > section:not(.hero), .finale').forEach((el) => io.observe(el))
}
