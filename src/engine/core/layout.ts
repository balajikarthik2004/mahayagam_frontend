import type { Scope } from './scope'

export interface Layout {
  /** Where an element starts in the page, in pixels. */
  topOf: (el: HTMLElement) => number
  /** The height of the pinned opening film. */
  pinH: () => number
}

/** Positions are measured once, and again only when the layout changes. */
export function createLayout(scope: Scope, pin: HTMLElement): Layout {
  const tops = new Map<HTMLElement, number>()
  let pinHeight = 0

  const forget = () => {
    tops.clear()
    pinHeight = 0
  }
  scope.on(window, 'resize', forget)
  scope.resize(forget).observe(document.body)

  return {
    pinH: () => pinHeight || (pinHeight = pin.offsetHeight),
    topOf(el) {
      let top = tops.get(el)
      if (top === undefined) {
        top = el.getBoundingClientRect().top + scrollY
        tops.set(el, top)
      }
      return top
    },
  }
}
