import { clamp, ramp } from '../core/math'

/** Frames in the shot. */
export const N = 192
/** Phones and other tall screens. */
export const tall = () => innerWidth / innerHeight < 0.9
// the hand-off: the film ends on the trishula beside Shiva, the camera pushes into it, and it wakes as light
export const F1 = 0.8,
  Q0 = 0.83 // the film ends at F1 of the pin, the push runs from Q0 to the end
// how far the film has got at each point of the pin: slow while the eyes open, resting on frame 76, his eyes ablaze, and again on his calm face while the words are read
const REEL = [
  [0.018, 0],
  [0.089, 18],
  [0.313, 50],
  [0.402, 76],
  [0.458, 76],
  [0.545, 112],
  [0.675, 117],
  [F1, N - 1],
]
export const filmAt = (p: number) => {
  let k = 1
  while (k < REEL.length - 1 && p > REEL[k][0]) k++
  const [a, x] = REEL[k - 1],
    [b, y] = REEL[k]
  return x + (y - x) * clamp((p - a) / (b - a), 0, 1)
}

// the eyes in the film: frame, distance of each from the middle, height (fractions of the picture)
const EYES = [
  [0, 0.315, 0.52],
  [16, 0.31, 0.505],
  [24, 0.3, 0.49],
  [32, 0.26, 0.47],
  [36, 0.255, 0.455],
  [40, 0.236, 0.438],
  [44, 0.222, 0.42],
  [48, 0.213, 0.413],
  [52, 0.197, 0.408],
  [56, 0.18, 0.392],
  [60, 0.168, 0.39],
  [64, 0.152, 0.385],
  [76, 0.115, 0.385],
]
export function eyesAt(f: number) {
  let k = 1
  while (k < EYES.length - 1 && f > EYES[k][0]) k++
  const A = EYES[k - 1],
    B = EYES[k],
    t = clamp((f - A[0]) / (B[0] - A[0]), 0, 1)
  return { d: A[1] + (B[1] - A[1]) * t, y: A[2] + (B[2] - A[2]) * t }
}
export const eyesOn = (f: number) => ramp(f, 5, 15) * (1 - ramp(f, 57, 67)) // while the shot is about his eyes
export const TRI = { u: 0.2984, v: 0.207, h: 0.143 } // that trishula in the last frame: head centre, head height (tip to collar), as fractions of the frame
export const SCALE = innerWidth < 720 ? 0.68 : 1 // the particle trishula's size on phones
export const VIS_H = 2 * 20 * Math.tan((35 * Math.PI) / 360) // what the particle camera sees at the trishula's depth, in world units
export const HEAD = 2.95,
  HEAD_MID = 3.625 // the particle trishula's head: height, and centre above its middle
export const headAt = () => ({ x: innerWidth * (tall() ? 0.42 : 0.3), y: innerHeight * 0.235 }) // where the push brings the head
// His face while He sits: frame, centre and half height (fractions of the picture), how much light it needs
export const FACE = [
  [96, 0.5, 0.42, 0.24, 0.6],
  [110, 0.495, 0.31, 0.17, 1.12],
  [130, 0.492, 0.275, 0.105, 1],
  [160, 0.494, 0.275, 0.078, 1],
  [191, 0.497, 0.28, 0.078, 1],
]
