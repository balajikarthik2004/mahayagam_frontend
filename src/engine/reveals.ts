import { $$ } from './core/dom'
import type { Runtime } from './core/runtime'

/** Adds `in` to each element the first time it comes into view; the CSS does the rest. */
export function revealOnce({ scope }: Runtime, elements: Element[], threshold: number): void {
  const observer = scope.intersection(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.classList.add('in')
        observer.unobserve(target)
      }
    },
    { threshold },
  )
  for (const el of elements) observer.observe(el)
}

/** Named reveals (`data-reveal="film"`) are cued by their own scenes, so only the unnamed ones are watched here. */
export function mountReveals(rt: Runtime): void {
  revealOnce(rt, $$('[data-reveal=""]'), 0.3)
  revealOnce(rt, $$('.rise, .awards-stage'), 0.15)
  revealOnce(rt, $$('.tiers'), 0.35)
  revealOnce(rt, $$('.facts, .qa'), 0.2)
}
