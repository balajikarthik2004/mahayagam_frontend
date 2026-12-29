import { context2d } from '../core/dom'
import { TAU } from '../core/math'
import { HEAD, HEAD_MID, TRI } from '../hero/film'

type Vec = [number, number, number]
type Palette = [weight: number, colour: number[]][]

/** Every mote of the light: its place on the trishula, the damru and the cloth, or in orbit, and its place in the film. */
export function createMotes() {
  const phone = innerWidth < 720,
    N = phone ? 8000 : 20000,
    O = phone ? 700 : 1800,
    ALL = N + O // kept sparse, so the forms stay clear
  const rnd = Math.random
  const vec = (f: (axis: number) => number): Vec => [f(0), f(1), f(2)]
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  const DEEP: Palette = [
    [0.45, hex('#3f74ff')],
    [0.35, hex('#2b56d6')],
    [0.2, hex('#7aa6ff')],
  ]
  const SILVER: Palette = [
    [0.6, hex('#eef2f8')],
    [0.4, hex('#a9b6cb')],
  ]
  const RED: Palette = [
    [0.55, hex('#e2231a')],
    [0.3, hex('#ff3b2f')],
    [0.15, hex('#ff6a50')],
  ]
  const DUST: Palette = [
    [0.42, hex('#bcd6ff')],
    [0.25, hex('#5f8fff')],
    [0.15, hex('#eef2f8')],
    [0.18, hex('#ff3b2f')],
  ]
  const pick = (pal: Palette) => {
    const r = rnd()
    let a = 0
    for (const [w, c] of pal) {
      a += w
      if (r <= a) return c
    }
    return pal[0][1]
  }

  const pos = new Float32Array(ALL * 3),
    nor = new Float32Array(ALL * 3),
    col = new Float32Array(ALL * 3),
    scat = new Float32Array(ALL * 3)
  const siz = new Float32Array(ALL),
    sed = new Float32Array(ALL),
    clo = new Float32Array(ALL),
    kind = new Float32Array(ALL),
    prt = new Float32Array(ALL)
  let n = 0,
    part = 0 // part 0: the trishula, which lights up in place; 1: the damru and cloth, which gather in
  const gatherFrom = (i: number, x: number, y: number, z: number) => {
    if (!part) {
      scat.set([x + (rnd() - 0.5) * 0.5, y + (rnd() - 0.3) * 0.6, z + (rnd() - 0.5) * 0.5], i)
      return
    }
    const a = rnd() * TAU,
      b = Math.acos(rnd() * 2 - 1),
      rr = 2 + rnd() * 4
    scat.set(
      [
        x + Math.sin(b) * Math.cos(a) * rr,
        y + Math.cos(b) * rr,
        z + Math.sin(b) * Math.sin(a) * rr,
      ],
      i,
    )
  }
  function put(
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    c: number[],
    u = -1,
  ) {
    if (n >= N) return
    const i = n * 3,
      l = Math.hypot(nx, ny, nz) || 1,
      j = rnd() * (part ? 0.06 : 0.015) // a little depth, so the light has body
    pos.set([x + (nx / l) * j, y + (ny / l) * j, z + (nz / l) * j], i)
    nor.set([nx / l, ny / l, nz / l], i)
    col.set(c, i)
    gatherFrom(i, x, y, z)
    siz[n] = part
      ? rnd() < 0.04
        ? 1.6 + rnd()
        : 0.35 + rnd() * rnd() * 0.75
      : rnd() < 0.025
        ? 1.1 + rnd() * 0.6
        : 0.2 + rnd() * rnd() * 0.42 // the trishula's motes are fine, so its edges stay crisp
    sed[n] = rnd()
    clo[n] = u
    kind[n] = 0
    prt[n] = part
    n++
  }
  // the trishula: its outline traced from the last frame of the film (1280 x 720 px), so the light takes its exact shape
  const OUTLINE = {
    blade: [
      382.5, 96, 385, 105, 387, 120, 389, 140, 391, 158, 392.5, 170, 392, 178, 390, 185, 375, 185,
      373, 178, 372.5, 170, 374, 158, 376, 140, 378, 120, 380, 105,
    ],
    prong: [
      355, 113, 353, 122, 352, 131, 350.5, 143, 348.5, 152, 344, 161, 338.5, 170, 335.5, 181, 336,
      191, 340, 200, 346.5, 206, 356.5, 210, 368, 211.5, 382.5, 210, 382.5, 196, 376, 191, 371,
      196.5, 365, 199, 357, 196.5, 352, 190, 350.2, 181, 351, 171, 354, 163, 358.5, 155, 360.5, 143,
      360, 131, 358.5, 121, 356.5, 114,
    ], // the left one; the right is its mirror
    neck: [373, 203, 392, 203, 390.5, 210, 392, 216, 373, 216, 374.5, 210],
    grip: [
      369, 214, 395, 214, 395, 240, 394, 268, 390.5, 285, 387.5, 300, 386, 312, 373, 312, 372, 300,
      369.5, 285, 367, 268, 367.5, 240,
    ],
    shaft: [373.7, 310, 385.3, 310, 381.5, 480, 370.3, 480],
    ball: [382.5, 190, 7.5],
  }
  const BRIGHT: Palette = [
    [0.55, hex('#eef2f8')],
    [0.45, hex('#cfe0ff')],
  ]
  const BODY: Palette = [
    [0.4, hex('#5b8cff')],
    [0.34, hex('#8fb8ff')],
    [0.23, hex('#3f74ff')],
    [0.03, hex('#ff3b2f')],
  ]
  {
    const S = 4,
      BX = 330,
      BY = 92,
      gw = 106 * S,
      gh = 392 * S // a grid four times finer than the frame, around the trishula
    const cnv = document.createElement('canvas')
    cnv.width = gw
    cnv.height = gh
    const c2 = context2d(cnv, { willReadFrequently: true })
    c2.fillStyle = '#fff'
    const poly = (pts: number[]) => {
      c2.beginPath()
      for (let i = 0; i < pts.length; i += 2) c2.lineTo((pts[i] - BX) * S, (pts[i + 1] - BY) * S)
      c2.closePath()
      c2.fill()
    }
    poly(OUTLINE.blade)
    poly(OUTLINE.prong)
    poly(OUTLINE.prong.map((v, i) => (i % 2 ? v : 765 - v)))
    poly(OUTLINE.neck)
    poly(OUTLINE.grip)
    poly(OUTLINE.shaft)
    const [bx, by, br] = OUTLINE.ball
    c2.beginPath()
    c2.arc((bx - BX) * S, (by - BY) * S, br * S, 0, TAU)
    c2.fill()
    // distance from every point inside to the outline, in grid steps (two-pass chamfer)
    const px = c2.getImageData(0, 0, gw, gh).data,
      D = new Float32Array(gw * gh),
      R2 = Math.SQRT2
    for (let i = 0; i < gw * gh; i++) D[i] = px[i * 4] > 127 ? 1e9 : 0
    for (let y = 0; y < gh; y++)
      for (let x = 0; x < gw; x++) {
        const i = y * gw + x
        if (!D[i]) continue
        let d = D[i]
        if (x > 0) d = Math.min(d, D[i - 1] + 1)
        if (y > 0) {
          d = Math.min(d, D[i - gw] + 1)
          if (x > 0) d = Math.min(d, D[i - gw - 1] + R2)
          if (x < gw - 1) d = Math.min(d, D[i - gw + 1] + R2)
        }
        D[i] = d
      }
    for (let y = gh - 1; y >= 0; y--)
      for (let x = gw - 1; x >= 0; x--) {
        const i = y * gw + x
        if (!D[i]) continue
        let d = D[i]
        if (x < gw - 1) d = Math.min(d, D[i + 1] + 1)
        if (y < gh - 1) {
          d = Math.min(d, D[i + gw] + 1)
          if (x < gw - 1) d = Math.min(d, D[i + gw + 1] + R2)
          if (x > 0) d = Math.min(d, D[i + gw - 1] + R2)
        }
        D[i] = d
      }
    const at = (x: number, y: number) =>
      D[Math.min(gh - 1, Math.max(0, y)) * gw + Math.min(gw - 1, Math.max(0, x))]
    const k = HEAD / (TRI.h * 720),
      ox = TRI.u * 1280,
      oy = TRI.v * 720,
      want = Math.round(N * 0.76)
    for (let made = 0; made < want;) {
      const gx = (rnd() * gw) | 0,
        gy = (rnd() * gh) | 0,
        d = at(gx, gy)
      if (!d) continue
      const fx = BX + (gx + rnd()) / S,
        fy = BY + (gy + rnd()) / S
      if (fy > 440 && rnd() > (480 - fy) / 40) continue // the shaft fades out below
      const edge = Math.exp(-(d - 1) / (S * 0.7))
      if (rnd() > (1 + 4 * edge) / 5) continue // more light along the outline, so the shape reads crisply
      let cx = gx,
        cy = gy // climb to the ridge to learn how thick the form is here
      for (let step = 0; step < 90; step++) {
        let nx = cx,
          ny = cy
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++)
            if (at(cx + i, cy + j) > at(nx, ny)) {
              nx = cx + i
              ny = cy + j
            }
        if (nx === cx && ny === cy) break
        cx = nx
        cy = ny
      }
      const r = at(cx, cy),
        sx = at(gx + 1, gy) - at(gx - 1, gy),
        sy = at(gx, gy + 1) - at(gx, gy - 1),
        sl = Math.hypot(sx, sy) || 1
      const off = Math.min(1, (r - d) / r),
        side = rnd() < 0.5 ? -1 : 1,
        zz = Math.sqrt(1 - off * off) * side
      const flat = fy < 208 ? 0.42 : 1 // blades are flat, the grip and shaft are round
      const lit =
        edge > 0.5 ||
        (fy < 186 && Math.abs(fx - 382.5) < 1.1) || // the outline, the blade's centre ridge,
        (fy > 214 && fy < 312 && Math.sin((fy + (fx - 380) * 0.9) * 1.1) > 0.55) // and the wrap on the grip catch the light
      put(
        (fx - ox) * k,
        HEAD_MID - (fy - oy) * k,
        ((zz * r) / S) * flat * k,
        (-sx / sl) * off,
        (sy / sl) * off,
        zz / flat,
        lit ? pick(BRIGHT) : pick(BODY).map((v) => v * 0.48),
      ) // dark metal, bright rim light
      made++
    }
  }

  // damru, tied to the shaft: deep blue, a silver lattice, a red band
  part = 1
  const C = [0.3, -0.45, 0.42],
    L = 1.2,
    D = [1, -0.15, -0.5].map((v, _, a) => v / Math.hypot(...a))
  const E1 = [D[2], 0, -D[0]].map((v, _, a) => v / Math.hypot(...a))
  const E2 = [D[1] * E1[2] - D[2] * E1[1], D[2] * E1[0] - D[0] * E1[2], D[0] * E1[1] - D[1] * E1[0]]
  const at = (a: number, ph: number, r: number) =>
    vec((j) => C[j] + D[j] * a * L + (E1[j] * Math.cos(ph) + E2[j] * Math.sin(ph)) * r)
  const radial = (ph: number) => vec((j) => E1[j] * Math.cos(ph) + E2[j] * Math.sin(ph))
  const BAND = hex('#e2231a')
  for (let k = 0; k < N * 0.05; k++) {
    const a = rnd() * 2 - 1,
      ph = rnd() * TAU,
      p = at(a, ph, 0.4 + 0.4 * Math.abs(a)),
      rd = radial(ph),
      sg = Math.sign(a)
    const q1 = ((ph / TAU) * 7 + a * 1.6) % 1,
      q2 = ((((ph / TAU) * 7 - a * 1.6) % 1) + 1) % 1
    const c =
      Math.abs(a) > 0.93
        ? BAND
        : Math.min(q1, 1 - q1) < 0.07 || Math.min(q2, 1 - q2) < 0.07
          ? pick(SILVER)
          : pick(DEEP)
    put(
      ...p,
      rd[0] - D[0] * sg * 0.33,
      rd[1] - D[1] * sg * 0.33,
      rd[2] - D[2] * sg * 0.33,
      c.map((v) => v * 0.6),
    )
  }
  for (let k = 0; k < N * 0.02; k++) {
    const sg = rnd() < 0.5 ? -1 : 1,
      r = 0.8 * Math.sqrt(rnd()),
      p = at(sg, rnd() * TAU, r)
    put(
      ...p,
      D[0] * sg,
      D[1] * sg,
      D[2] * sg,
      (r < 0.66 ? pick(SILVER) : BAND).map((v) => v * 0.55),
    )
  }
  for (let k = 0; k < N * 0.012; k++) {
    // the cloth knot round the waist
    const ph = rnd() * TAU,
      b = rnd() * TAU,
      rd = radial(ph),
      R = 0.45 + 0.13 * Math.cos(b)
    put(...vec((j) => C[j] + rd[j] * R + D[j] * 0.13 * Math.sin(b)), ...rd, pick(RED))
  }
  // the cloth, flowing down and to the right
  const cc = [
    [0.45, -0.75, 0.55],
    [0.75, -2.3, 0.9],
    [1.7, -3.3, 0.2],
    [3.2, -4.3, 0.5],
  ]
  const cloth = (t: number) => {
    const m = 1 - t
    return vec(
      (j) =>
        m * m * m * cc[0][j] +
        3 * m * m * t * cc[1][j] +
        3 * m * t * t * cc[2][j] +
        t * t * t * cc[3][j],
    )
  }
  while (n < N) {
    const u = rnd(),
      v = rnd() - 0.5,
      w = 0.5 + 0.9 * u,
      th = 0.6 * Math.sin(u * 3)
    const A = [0.707 * Math.cos(th), 0.707 * Math.cos(th), Math.sin(th)],
      c0 = cloth(u),
      c1 = cloth(Math.min(1, u + 0.01))
    const F = vec((j) => c1[j] - c0[j])
    put(
      c0[0] + A[0] * v * w,
      c0[1] + A[1] * v * w,
      c0[2] + A[2] * v * w,
      F[1] * A[2] - F[2] * A[1],
      F[2] * A[0] - F[0] * A[2],
      F[0] * A[1] - F[1] * A[0],
      pick(RED).map((v) => v * 0.75),
      u,
    )
  }
  // cosmic dust that orbits and spirals up the form: dense close in, scattered at the edges
  for (let k = N; k < ALL; k++) {
    const i = k * 3,
      r = 0.45 + Math.pow(rnd(), 1.8) * 3.4
    pos.set([r, rnd() * 11 - 5.5, rnd() * TAU], i) // radius, height, angle
    nor.set([((rnd() < 0.5 ? -1 : 1) * (0.15 + rnd() * 0.45)) / Math.sqrt(r), 0, 0], i) // angular speed, slower farther out
    col.set(pick(DUST), i)
    const sa = rnd() * TAU,
      sr = 4 + rnd() * 5
    scat.set([Math.cos(sa) * sr, (rnd() * 2 - 1) * 6, Math.sin(sa) * sr], i)
    siz[k] = rnd() < 0.05 ? 1.8 + rnd() * 1.4 : 0.3 + rnd() * rnd() * 0.9
    sed[k] = rnd()
    clo[k] = -1
    kind[k] = 1
    prt[k] = 1
  }

  // at the end the light becomes a film: about a third outlines the screen, the rest become its first frame
  const frm = new Float32Array(ALL * 3),
    fcol = new Float32Array(ALL * 3),
    isFill = new Uint8Array(ALL)
  const EDGE: Palette = [
    [0.52, hex('#eef2f8')],
    [0.34, hex('#7aa6ff')],
    [0.14, hex('#ff3b2f')],
  ]
  for (let k = 0; k < ALL; k++) {
    const i = k * 3
    if (rnd() < 0.34) {
      const s = rnd() * 50,
        j = (rnd() - 0.5) * 0.01 + (rnd() < 0.12 ? (rnd() - 0.5) * 0.045 : 0) // a fine line, with a little glow spilling off it
      const [u, v] =
        s < 16
          ? [s / 8 - 1, 1 + (j * 16) / 9]
          : s < 32
            ? [(s - 16) / 8 - 1, -1 - (j * 16) / 9]
            : s < 41
              ? [-1 - j, (s - 32) / 4.5 - 1]
              : [1 + j, (s - 41) / 4.5 - 1]
      frm.set([u, v, 0], i)
      fcol.set(pick(EDGE), i)
    } else {
      isFill[k] = 1
      frm.set([rnd() * 2 - 1, rnd() * 2 - 1, 1], i)
      fcol.set(col.slice(i, i + 3), i)
    }
  }
  const fillCount = isFill.reduce((a, v) => a + v, 0)
  return { count: ALL, pos, nor, col, scat, siz, sed, clo, kind, prt, frm, fcol, isFill, fillCount }
}
export type Motes = ReturnType<typeof createMotes>
