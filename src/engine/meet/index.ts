import { $, $$ } from '../core/dom'
import { clamp, ramp } from '../core/math'
import type { Runtime } from '../core/runtime'

/** Meet them on stage: the lamps come up in the temple courtyard, the first three speakers, then the other three in the same place. */
export function mountMeet({ scope, raf, topOf }: Runtime): void {
  const meet = $('#meet'),
    st = $('.meet-stage', meet),
    scene = $('.meet-set', meet),
    box = $('.s3', meet),
    sets = $$('.trio', meet)
  let g: number | null = null,
    last = 0,
    on = false,
    key = ''
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    g =
      g == null || Math.abs(scrollY - g) > innerHeight * 2.5
        ? scrollY
        : g + (scrollY - g) * (1 - Math.exp(-dt * 6))
    if (Math.abs(scrollY - g) < 0.3) g = scrollY
    const ih = innerHeight,
      x = (g - topOf(meet)) / ih,
      end = meet.offsetHeight / ih - 1,
      k = x.toFixed(4) // x: screens since it reached the top; end: when it lets go
    if (k !== key) {
      key = k
      const h = clamp(x / (end - 0.5), 0, 1),
        come = ramp(x, -0.75, -0.08),
        go = ramp(x, end - 0.44, end + 0.08)
      st.style.opacity = (come * (1 - go)).toFixed(3)
      st.style.webkitMaskImage = st.style.maskImage =
        come < 1
          ? `linear-gradient(180deg,rgba(0,0,0,${(clamp((come - 0.6) / 0.4, 0, 1) ** 2).toFixed(3)}),#000 55%)`
          : ''
      scene.style.transform = `scale(${(1.06 - 0.06 * clamp((x + 0.8) / (end + 0.8), 0, 1)).toFixed(4)})`
      box.style.transform =
        come < 1 || go > 0
          ? `perspective(1300px) translate3d(0,${((1 - come) * 60 - go * 20).toFixed(1)}px,${(-(1 - come) * 520 - go * 620).toFixed(1)}px) rotateX(${((1 - come) * -32 + go * 34).toFixed(2)}deg)`
          : ''
      ;[1 - ramp(h, 0.43, 0.53), ramp(h, 0.5, 0.6)].forEach((o, i) => {
        const s = sets[i].style
        s.opacity = o.toFixed(3)
        s.visibility = o < 0.01 ? 'hidden' : 'inherit'
        s.transform =
          o < 1
            ? `perspective(1500px) translate3d(${((i ? 1 : -1) * (1 - o) * 22).toFixed(1)}vw,0,${(-(1 - o) * 420).toFixed(1)}px) rotateY(${((i ? 1 : -1) * (1 - o) * 58).toFixed(2)}deg)`
            : ''
      })
    }
    if (on) raf(frame)
  }
  scope
    .intersection(
      (es) => {
        const v = es[0].isIntersecting
        if (v && !on) {
          on = true
          raf(frame)
        }
        on = v
      },
      { rootMargin: '0px 0px 60% 0px' },
    )
    .observe(meet)
  scope.on(window, 'resize', () => {
    key = ''
  })
}
