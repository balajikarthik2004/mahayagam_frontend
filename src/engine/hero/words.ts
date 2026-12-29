import { $, $$ } from '../core/dom'
import { clamp, smooth } from '../core/math'
import { eyesOn } from './film'

/** The words, tied to the frame. */
export function createWords(nav: HTMLElement) {
  const STAGES = $$('.copy .s').map((el) => ({
    el,
    a: Number(el.dataset.in),
    b: el.dataset.out ? Number(el.dataset.out) : null,
    lines: el.classList.contains('s1') ? [] : $$('.ln>span', el),
  }))
  let lastF = -1
  const ttl = $('#ttl'),
    first = $('#first'),
    veilEl = $('#veil'),
    shadeEl = $('.stage .shade')
  function stages(f: number) {
    if (Math.abs(f - lastF) < 0.02) return
    lastF = f
    const up = smooth(clamp((f - 3) / 17, 0, 1)) // the title goes to the top as his eyes begin to open
    ttl.style.transform = up
      ? `translateY(${(up * (nav.offsetHeight + 4 - first.offsetTop - ttl.offsetTop)).toFixed(1)}px) scale(${(1 - up * 0.5).toFixed(4)})`
      : ''
    const titleOpacity = 1 - smooth(clamp((f - 80) / 14, 0, 1)) // it leaves before the camera draws back
    ttl.style.opacity = titleOpacity.toFixed(3)
    veilEl.style.opacity = (up * titleOpacity * (1 - 0.3 * eyesOn(f))).toFixed(3)
    shadeEl.style.opacity = (1 - 0.75 * eyesOn(f)).toFixed(3) // his whole face is lit while his eyes open; the shade comes back for the words
    const W = 9
    for (const s of STAGES) {
      const tin = s.a < 0 ? 1 : smooth(clamp((f - (s.a - W)) / W, 0, 1))
      const tout = s.b == null ? 1 : 1 - smooth(clamp((f - s.b) / W, 0, 1))
      const o = tin * tout
      s.el.style.opacity = o.toFixed(3)
      s.el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
      s.el.style.transform = `translateY(${((1 - tout) * -28 + (s.lines.length ? 0 : (1 - tin) * 34)).toFixed(1)}px)`
      s.lines.forEach((ln, k) => {
        const t = smooth(clamp(tin * 1.5 - k * 0.3, 0, 1))
        ln.style.transform = `translateY(${((1 - t) * 150).toFixed(1)}%)`
      })
    }
  }

  return {
    stages,
    reset() {
      lastF = -1
    },
  }
}
