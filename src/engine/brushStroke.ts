import { $, $$ } from './core/dom'
import type { Runtime } from './core/runtime'
/** The gold stroke finds its place under the last word of the partners' heading. */
export function mountBrushStroke({ scope }: Runtime): void {
  const headEl = $('#partners .pt-head'),
    title = $('.pt-title', headEl),
    h2 = $('#partners-h'),
    brush = $<SVGSVGElement>('#pt-brush')
  const placeBrush = () => {
    const top = $('#partners .pt-top')
    top.classList.add('flat')
    const ws = $$('.w', h2),
      tr = title.getBoundingClientRect()
    let wr
    if (ws.length) wr = ws[ws.length - 1].getBoundingClientRect()
    else {
      const tn = h2.firstChild ?? h2,
        tx = (tn.textContent ?? '').trimEnd(),
        rg = document.createRange()
      rg.setStart(tn, tx.lastIndexOf(' ') + 1)
      rg.setEnd(tn, tx.length)
      wr = rg.getBoundingClientRect()
    }
    top.classList.remove('flat')
    const fs = parseFloat(getComputedStyle(h2).fontSize)
    Object.assign(brush.style, {
      left: wr.left - tr.left - fs * (ws.length ? 0 : 0.1) + 'px',
      top: wr.bottom - tr.top - fs * 0.44 + 'px',
      width: wr.width + fs * (ws.length ? 0.35 : 0.55) + 'px',
      height: fs * 0.3 + 'px',
    })
  }
  placeBrush()
  scope.resize(placeBrush).observe(title)
  if (document.fonts) document.fonts.ready.then(placeBrush)
}
