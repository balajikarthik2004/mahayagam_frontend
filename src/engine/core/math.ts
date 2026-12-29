export const TAU = Math.PI * 2

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v))

/** Smoothstep on 0..1. */
export const smooth = (t: number): number => t * t * (3 - 2 * t)

/** 0 before `a`, 1 after `b`, a smooth rise between. */
export const ramp = (v: number, a: number, b: number): number =>
  smooth(clamp((v - a) / (b - a), 0, 1))

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)
