import type { CSSProperties } from 'react'

/** CSS custom properties for a `style` prop, which React's typings do not allow by themselves. */
export const cssVars = (vars: Record<`--${string}`, string | number>): CSSProperties =>
  vars as CSSProperties
