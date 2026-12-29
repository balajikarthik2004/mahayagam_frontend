import * as THREE from 'three'
import { $, $$, context2d } from '../core/dom'
import { clamp, TAU } from '../core/math'
import type { Runtime } from '../core/runtime'

import type { Motes } from './motes'

/** Motes placed by the brightness of the film's first frame, in its colours. */
export function drawFilmFrame(
  { scope }: Runtime,
  geo: THREE.BufferGeometry,
  { count: ALL, frm, fcol, isFill }: Motes,
): void {
  const rnd = Math.random

  // the picture: motes placed by the brightness of the film's first frame, in its colours
  const filmV = $<HTMLVideoElement>('#film video'),
    still = new Image()
  still.onload = () => {
    if (!scope.active) return
    const w = 192,
      h = 108,
      c = document.createElement('canvas')
    c.width = w
    c.height = h
    const x = context2d(c, { willReadFrequently: true })
    x.drawImage(still, 0, 0, w, h)
    const px = x.getImageData(0, 0, w, h).data
    let mean = 0
    for (let o = 0; o < px.length; o += 4) mean += 0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]
    mean /= w * h * 255
    // a dark frame has its midtones lifted; a bright one keeps its contrast and colour, so it doesn't wash to white in light
    const dark = mean < 0.25,
      lp = dark ? 0.6 : 1.3,
      gam = dark ? 0.6 : 0.95,
      gain = clamp(0.36 / mean, 0.75, 1.6),
      sat = dark ? 1 : 1.25
    for (let k = 0; k < ALL; k++)
      if (isFill[k])
        for (let tries = 0; tries < 40; tries++) {
          const u = rnd(),
            v = rnd(),
            o = (((v * h) | 0) * w + ((u * w) | 0)) * 4
          const r = px[o] / 255,
            gg = px[o + 1] / 255,
            b = px[o + 2] / 255,
            l = 0.3 * r + 0.59 * gg + 0.11 * b
          if (rnd() < 0.1 + 0.9 * Math.pow(l, lp) || tries === 39) {
            // more motes where the picture is bright
            frm.set([u * 2 - 1, 1 - v * 2, 1], k * 3)
            fcol.set(
              [r, gg, b].map((q) => clamp(Math.pow(l + (q - l) * sat, gam) * gain, 0, 1)),
              k * 3,
            )
            break
          }
        }
    geo.attributes.aFrame.needsUpdate = true
    geo.attributes.aFCol.needsUpdate = true
  }
  if (filmV.poster) still.src = filmV.poster
}

/** Then Shiva: motes placed by each picture's light and its edges (the eyes, the tilak, the moon), in its own colours. */
export function drawDevaPictures(
  { scope }: Runtime,
  geo: THREE.BufferGeometry,
  { count: ALL }: Motes,
) {
  const rnd = Math.random
  const shv = new Float32Array(ALL * 4),
    shc = new Float32Array(ALL * 3) // xy: place in the portrait
  for (let k = 0; k < ALL; k++) {
    const a = rnd() * TAU,
      r = Math.sqrt(rnd()) * 0.35
    shv.set([Math.cos(a) * r, Math.sin(a) * r * 0.6 + 0.2, rnd(), rnd()], k * 4)
    shc.set([1, 0.82, 0.55], k * 3)
  }
  const devaEl = $('#ways .deva')
  const PW = 512,
    PH = Math.ceil((ALL * 5) / PW),
    picD = new Float32Array(PW * PH * 4) // per mote, per picture: x, y, its colour packed in one number, how bright
  const picTex = new THREE.DataTexture(picD, PW, PH, THREE.RGBAFormat, THREE.FloatType)
  picTex.minFilter = picTex.magFilter = THREE.NearestFilter
  {
    const els = $$<HTMLImageElement>('img', devaEl)
    const read = (im: HTMLImageElement, j: number) => {
      const w = 300,
        h = Math.max(100, Math.round((w * devaEl.offsetHeight) / Math.max(1, devaEl.offsetWidth))),
        c = document.createElement('canvas')
      c.width = w
      c.height = h
      const k0 = Math.max(w / im.naturalWidth, h / im.naturalHeight),
        sw = w / k0,
        sh = h / k0,
        fx = (parseFloat(els[j].style.getPropertyValue('--x')) || 50) / 100 // cropped as the page crops it
      const x = context2d(c, { willReadFrequently: true })
      x.drawImage(
        im,
        (im.naturalWidth - sw) * fx,
        (im.naturalHeight - sh) * 0.5,
        sw,
        sh,
        0,
        0,
        w,
        h,
      )
      const px = x.getImageData(0, 0, w, h).data,
        L = new Float32Array(w * h),
        cdf = new Float32Array(w * h)
      for (let i = 0; i < w * h; i++)
        L[i] = (0.3 * px[i * 4] + 0.59 * px[i * 4 + 1] + 0.11 * px[i * 4 + 2]) / 255
      let acc = 0
      for (let y = 0; y < h; y++)
        for (let xx = 0; xx < w; xx++) {
          // more of them on the light and on the edges, so faces and figures can be read
          const i = y * w + xx,
            ed =
              xx > 0 && xx < w - 1 && y > 0 && y < h - 1
                ? Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + w] - L[i - w])
                : 0
          const u = (xx + 0.5) / w,
            v = (y + 0.5) / h,
            al =
              (px[i * 4 + 3] / 255) *
              clamp(Math.min(u, 1 - u) / 0.08, 0, 1) *
              clamp((1 - v) / 0.16, 0, 1) // only on the figures, thinning as the page thins them
          acc += al * (0.05 + Math.pow(L[i], 1.8) + Math.min(ed, 0.6) * 1.6)
          cdf[i] = acc
        }
      for (let k = 0; k < ALL; k++) {
        const r = rnd() * acc
        let lo = 0,
          hi = w * h - 1
        while (lo < hi) {
          const mid = (lo + hi) >> 1
          if (cdf[mid] < r) lo = mid + 1
          else hi = mid
        }
        const l = L[lo],
          X = (((lo % w) + rnd()) / w) * 2 - 1,
          Y = 1 - ((((lo / w) | 0) + rnd()) / h) * 2
        const q = [0, 1, 2].map((n) =>
            clamp(Math.pow(Math.max(0, l + (px[lo * 4 + n] / 255 - l) * 1.25), 0.85) * 1.3, 0, 1),
          ),
          o = (k * 5 + j) * 4
        picD[o] = X
        picD[o + 1] = Y
        picD[o + 2] =
          Math.round(q[0] * 255) * 65536 + Math.round(q[1] * 255) * 256 + Math.round(q[2] * 255)
        picD[o + 3] = l
        if (!j) {
          shv[k * 4] = X
          shv[k * 4 + 1] = Y
          shc.set(q, k * 3)
        }
      }
      picTex.needsUpdate = true
      if (!j) {
        geo.attributes.aSh.needsUpdate = true
        geo.attributes.aShC.needsUpdate = true
      }
    }
    const ims = els.map((e, j) => {
      const im = new Image()
      im.onload = () => scope.timeout(() => read(im, j), j * 60)
      im.src = e.currentSrc || e.src
      return im
    })
    let shape = innerWidth / innerHeight,
      tm = 0
    scope.on(window, 'resize', () => {
      clearTimeout(tm)
      tm = scope.timeout(() => {
        const n = innerWidth / innerHeight
        if (Math.abs(n / shape - 1) < 0.12) return
        shape = n
        ims.forEach((im, j) => {
          if (im.naturalWidth) read(im, j)
        })
      }, 400)
    }) // turned on its side: cropped anew
  }

  return { picTex, shv, shc }
}
