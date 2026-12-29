/** Visitors who switch motion off get a still page: plain lists instead of pinned scenes. */
export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** `scrub` switches on the scroll-driven layout; `rm` is the still page. Must run before the first render. */
export function applyMotionClass(): void {
  document.documentElement.classList.add('js', prefersReducedMotion ? 'rm' : 'scrub')
}
