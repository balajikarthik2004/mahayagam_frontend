import { $, $$ } from '../core/dom'
import { clamp, ramp } from '../core/math'
import type { Runtime } from '../core/runtime'

/** Meet them on stage: the lamps come up in the temple courtyard, the first three speakers, then the other four in the same place. */
export function mountMeet({ scope, raf, topOf }: Runtime): void {
  const meet = $('#meet'),
    st = $('.meet-stage', meet),
    scene = $('.meet-set', meet),
    box = $('.s3', meet),
    sets = $$('.trio', meet),
    dots = $$('.meet-dots i', meet),
    cards = $$('.who', meet)
  for (const card of cards) {
    scope.on(
      card,
      'pointermove',
      (e) => {
        // the light on a card follows the pointer
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`)
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`)
      },
      { passive: true },
    )
    scope.on(card, 'click', (e) => {
      // on a touch screen, a tap opens the words about a speaker, and another closes them
      if ((e as PointerEvent).pointerType === 'mouse') return
      const open = !card.classList.contains('open')
      for (const other of cards) other.classList.toggle('open', open && other === card)
    })
  }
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
        : g + (scrollY - g) * (1 - Math.exp(-dt * 20))
    if (Math.abs(scrollY - g) < 0.3) g = scrollY
    const ih = innerHeight,
      x = (g - topOf(meet)) / ih,
      end = meet.offsetHeight / ih - 1,
      k = x.toFixed(4) // x: screens since it reached the top; end: when it lets go
    if (k !== key) {
      key = k
      const h = clamp(x / (end - 0.5), 0, 1),
        come = ramp(x, -1, -0.32),
        go = ramp(x, end - 0.16, end + 0.28)
      st.style.opacity = (come * (1 - go)).toFixed(3)
      scene.style.transform = `scale(${(1.05 - 0.05 * clamp((x + 0.8) / (end + 0.8), 0, 1)).toFixed(4)})`
      box.style.transform =
        come < 1 || go > 0
          ? `translate3d(0,${((1 - come) * 32 - go * 24).toFixed(1)}px,0) scale(${(0.955 + 0.045 * come - 0.035 * go).toFixed(4)})`
          : ''
      ;[1 - ramp(h, 0.34, 0.56), ramp(h, 0.46, 0.68)].forEach((o, i) => {
        const s = sets[i].style,
          away = 1 - o,
          dir = i ? 1 : -1
        s.opacity = (o * o * (3 - 2 * o)).toFixed(3)
        s.visibility = o < 0.01 ? 'hidden' : 'inherit'
        s.pointerEvents = o > 0.6 ? 'auto' : 'none'
        s.transform =
          o < 1
            ? `perspective(1800px) translate3d(${(dir * away * 7).toFixed(2)}vw,0,${(-away * 90).toFixed(1)}px) rotateY(${(dir * away * 12).toFixed(2)}deg) scale(${(1 - away * 0.06).toFixed(4)})`
            : ''
        dots[i].classList.toggle('on', o >= 0.5)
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
