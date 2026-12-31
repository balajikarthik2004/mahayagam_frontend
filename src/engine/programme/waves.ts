const S = Math.sin
/** A soft hill of height 1 at `c`, `w` wide. */
export const bump = (u: number, c: number, w: number) => Math.exp(-((u - c) * (u - c)) / (w * w))
/** The wave for each event: `u` is the place across the screen, 0..1, and `t` the time in seconds. */
export const WAVES: ((u: number, t: number) => number)[] = [
  (u, t) => 0.34 + 0.2 * S(u * 14 - t * 1.5) + 0.12 * S(u * 31 + t * 1.1), // chanting: a long, even swell
  (u, t) =>
    0.16 + 0.34 * Math.abs(S(u * 40 + t * 2)) * (0.35 + 0.65 * Math.max(0, S(u * 7 - t * 1.3))), // a talk: phrases and pauses
  (u, t) => 0.16 + 0.1 * S(u * 9 + t * 0.9) + 0.06 * S(u * 22 - t), // dinner: quiet
  (u, t) => 0.25 + 0.6 * Math.abs(S(u * 23 + t * 2.4) * S(u * 11 - t * 1.7)), // the concert
  (u, t) => {
    const a = 0.5 + 0.5 * S(t * 1.6),
      side = u < 0.5 ? a : 1 - a
    return 0.12 + side * 0.75 * Math.abs(S(u * 46 + t * 5)) * bump(u, u < 0.5 ? 0.25 : 0.75, 0.2)
  }, // pattimandram: one side, then the other
  (u, t) => 0.08 + (0.3 + 0.24 * S(t * 0.8)) * bump(u, 0.5, 0.3), // meditation: one slow breath
  (u, t) => {
    let v = 0.1
    for (let k = 0; k < 5; k++)
      v += 0.7 * Math.pow(Math.max(0, S(t * 2 + k * 1.9)), 6) * bump(u, 0.1 + k * 0.2, 0.03)
    return v
  }, // the quiz: hands going up
  (u, t) =>
    0.2 +
    0.72 *
      Math.pow(Math.abs(S(t * 3.4)), 3) *
      Math.abs(S(u * 60 + t * 3)) *
      (0.5 + 0.5 * S(u * 13)) +
    0.16 * Math.abs(S(u * 29 - t * 4)), // the band: a beat
  (u, t) =>
    0.14 +
    (0.52 + 0.22 * S(t * 2.2 + u * 8)) * bump(u, 0.5 + 0.32 * S(t * 1.1), 0.14) +
    0.18 * Math.pow(Math.max(0, S(u * 22 - t * 3)), 4), // the awards: a celebration sweep
  (u, t) => {
    const c = (Math.floor(u * 13) + 0.5) / 13
    return 0.12 + (0.62 + 0.12 * S(t * 7 + c * 50)) * bump(u, c + 0.004 * S(t * 5 + c * 30), 0.018)
  }, // the aarti: a row of flames
]
