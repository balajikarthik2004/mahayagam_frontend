import { prefersReducedMotion } from '@/lib/motion'
import { $ } from './dom'
import { createClock, type Clock } from './clock'
import { createLayout, type Layout } from './layout'
import { Scope } from './scope'

/** The mouse, from -1 to 1 on each axis. `active` turns true at the first mouse move. */
export interface Pointer {
  x: number
  y: number
  active: boolean
}

/** What every scene is given: one clock, one set of measurements, one pointer, one lifetime. */
export interface Runtime extends Clock, Layout {
  scope: Scope
  reducedMotion: boolean
  pointer: Pointer
}

export function createRuntime(): Runtime {
  const scope = new Scope()
  return {
    scope,
    reducedMotion: prefersReducedMotion,
    pointer: { x: 0, y: 0, active: false },
    ...createClock(scope),
    ...createLayout(scope, $('#pin')),
  }
}
