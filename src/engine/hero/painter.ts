import { context2d } from '../core/dom'
import { clamp, ramp } from '../core/math'
import type { Runtime } from '../core/runtime'
import { eyesAt, eyesOn, FACE, HEAD, headAt, N, SCALE, tall, TRI, VIS_H } from './film'
import type { FrameStore } from './frameStore'
/** The camera's move into the trishula: how far in, how dark the rest, how far the picture has let go. */
export interface Push {
  e: number
  veil: number
  fade: number
}

/** Draws one frame of the shot, with the light that is added to it. */
export function createPainter({ res }: Runtime, cv: HTMLCanvasElement, store: FrameStore) {
  const { SET, OFF, imgs, blobs, poster, state, nearest, isWide } = store
  const ctx = context2d(cv, { alpha: false })
  let push: Push = { e: 0, veil: 0, fade: 0 }

  function sizeFrames() {
    const d = res(tall() ? 1.5 : 1.25) // the frames are 1280 wide: more pixels than this add nothing
    cv.width = Math.round(innerWidth * d)
    cv.height = Math.round(innerHeight * d)
    ctx.imageSmoothingQuality = 'high'
    state.dirty = true
  }
  function draw(i: number, nextPush: Push) {
    push = nextPush
    if (OFF && i > 0 && state.shown > -1e3) {
      // after a long jump, hold the picture for the moment the new one takes to decode
      const b = nearest(i, blobs),
        r = nearest(i)
      if (b >= 0 && b !== r && Math.abs(b - i) + 12 < (r < 0 ? 1e3 : Math.abs(r - i))) return
    }
    const W = cv.width,
      H = cv.height,
      portrait = tall(),
      d = W / innerWidth
    const k = nearest(i),
      wide = k >= 0 && isWide(k),
      sx = wide ? 0 : SET.sx,
      sw = wide ? 1 : SET.sw
    const fk = (clamp(k < 0 ? 0 : k, 0, SET.n - 1) / (SET.n - 1)) * (N - 1),
      on = push.e > 0 ? 0 : eyesOn(fk),
      eye = eyesAt(fk)
    const rH = portrait ? H * 0.64 : H // on phones the picture sits in the top two thirds
    const s = Math.max(W / 1920, rH / 1080)
    let fw = 1920 * s,
      fh = 1080 * s,
      fx = (W - fw) / 2,
      fy = portrait ? 0 : (H - fh) / 2
    if (push.e > 0) {
      // the camera pushes into the trishula, until its head matches the one made of light
      const Z = (HEAD * SCALE * innerHeight) / VIS_H / ((TRI.h * fh) / d),
        at = headAt()
      const hx = fx + TRI.u * fw,
        hy = fy + TRI.v * fh,
        z = 1 + (Z - 1) * push.e
      const nx = hx + (at.x * d - hx) * push.e,
        ny = hy + (at.y * d - hy) * push.e
      fw *= z
      fh *= z
      fx = nx - TRI.u * fw
      fy = ny - TRI.v * fh
    }
    let sink = 0
    if (portrait && push.e === 0)
      sink = Math.max(0, 214 * d - fy - eye.y * fh) * ramp(fk, 13, 20) * (1 - ramp(fk, 78, 90)) // on a phone his eyes stay below the title for as long as it is up there
    if (portrait && push.e === 0)
      sink = Math.max(
        sink,
        Math.max(0, 126 * d - fy - 0.165 * fh) * ramp(fk, 97, 112) * (1 - ramp(fk, 135, 185)),
      ) // and His forehead clear of the menu while the words are up
    if (on > 0) {
      // on a phone both eyes must fit: the camera steps back, and comes in again as they blaze
      const back = ramp(fk, 13, 20) * (1 - ramp(fk, 48, 59)),
        z = 1 + (Math.min(1, W / ((2 * eye.d + 0.22) * fw)) - 1) * back,
        ey0 = fy + eye.y * fh
      if (portrait) sink = Math.max(sink, Math.max(0, H * 0.44 - ey0) * back) // and they come down a little, towards the middle of the screen
      const ey = ey0 + sink
      fw *= z
      fh *= z
      fx = (W - fw) / 2
      fy = ey - eye.y * fh
    } else fy += sink
    ctx.fillStyle = '#03060F'
    ctx.fillRect(0, 0, W, H)
    state.shown = k < 0 ? i : k
    if ((i === 0 || k < 0) && poster.complete && poster.naturalWidth) {
      ctx.drawImage(poster, fx, fy, fw, fh)
    } else if (k >= 0) {
      const image = imgs[k]
      if (image) ctx.drawImage(image, fx + sx * fw, fy, sw * fw, fh)
    }
    ctx.globalAlpha = 1
    if (sx > 0) {
      // soften the sides of the phone crop, which the push can bring into view
      const L = fx + sx * fw,
        R = L + sw * fw
      fadeEdge(L, L + 0.03 * fw)
      fadeEdge(R, R - 0.03 * fw)
    }
    if (portrait) {
      // let the picture sink into the night
      ctx.globalAlpha = 1 - ramp(fk, 13, 20) * (1 - ramp(fk, 48, 59))
      const g = ctx.createLinearGradient(0, rH * 0.52 + sink, 0, rH + sink)
      g.addColorStop(0, 'rgba(3,6,15,0)')
      g.addColorStop(1, 'rgba(3,6,15,1)')
      ctx.fillStyle = g
      ctx.fillRect(0, rH * 0.52 + sink, W, rH * 0.48 + 2)
      ctx.fillStyle = '#03060F'
      ctx.fillRect(0, rH + sink, W, H - rH - sink)
      ctx.globalAlpha = 1
    }
    if (portrait && on > 0 && k >= 0) {
      // stepped back, the picture is shorter than the screen: above and below, it melts into a soft blue of its own colour
      const w = Math.ceil(W / 8),
        h = Math.ceil(H / 8)
      if (amb.width !== w || amb.height !== h) {
        amb.width = w
        amb.height = h
      }
      ax.globalCompositeOperation = 'source-over'
      const n = ax.createLinearGradient(0, 0, 0, h)
      n.addColorStop(0, '#071a33')
      n.addColorStop(0.3, '#0b2647')
      n.addColorStop(0.6, '#0d2c50')
      n.addColorStop(1, '#050c1b')
      ax.fillStyle = n
      ax.fillRect(0, 0, w, h)
      ax.globalCompositeOperation = 'destination-out'
      const g = ax.createLinearGradient(0, fy / 8, 0, (fy + fh) / 8)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(0.3, '#000')
      g.addColorStop(0.66, '#000')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ax.fillStyle = g
      ax.fillRect(0, 0, w, h)
      ctx.globalAlpha = on
      ctx.drawImage(amb, 0, 0, W, H)
      ctx.globalAlpha = 1
    }
    if (portrait && on <= 0 && sink > 0) {
      const g = ctx.createLinearGradient(0, fy, 0, fy + 90 * d)
      g.addColorStop(0, 'rgba(3,6,15,1)')
      g.addColorStop(1, 'rgba(3,6,15,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, fy + 90 * d)
    } // its top edge melts away
    if (on > 0) theEyes(fk, eye, fx, fy, fw, fh)
    const calm = push.veil < 1 ? ramp(fk, 97, 114) * (1 - push.veil) : 0
    if (calm > 0) {
      // Shiva seated: the sky goes quiet, and the light is on His face
      let a = 1
      while (a < FACE.length - 1 && fk > FACE[a][0]) a++
      const A = FACE[a - 1],
        B = FACE[a],
        t = clamp((fk - A[0]) / (B[0] - A[0]), 0, 1),
        v = (n: number) => A[n] + (B[n] - A[n]) * t,
        X = fx + v(1) * fw,
        Y = fy + v(2) * fh,
        R = v(3) * fh
      const spot = (
        y: number,
        rx: number,
        ry: number,
        mode: GlobalCompositeOperation,
        stops: [number, string][],
      ) => {
        ctx.save()
        ctx.globalCompositeOperation = mode
        ctx.globalAlpha = calm
        ctx.translate(X, y)
        ctx.scale(rx / ry, 1)
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry)
        for (const [at, c] of stops) g.addColorStop(at, c)
        ctx.fillStyle = g
        if (mode === 'multiply') ctx.fillRect(-W * 9, -H * 9, W * 18, H * 18)
        else ctx.fillRect(-ry, -ry, ry * 2, ry * 2)
        ctx.restore()
      }
      spot(Y + R * 2.6, R * 4.6, R * 5.6, 'multiply', [
        [0, 'rgb(225,228,235)'],
        [0.45, 'rgb(190,195,206)'],
        [1, 'rgb(82,86,102)'],
      ])
      const q = v(4),
        tone = (...c: number[]) => 'rgb(' + c.map((n) => Math.round(n * q)) + ')'
      spot(Y, R * 0.78, R * 1.3, 'color-dodge', [
        [0, tone(128, 124, 118)],
        [0.55, tone(104, 100, 95)],
        [1, 'rgb(0,0,0)'],
      ])
    }
    if (push.veil > 0) {
      // everything but the trishula sinks into the night
      ctx.save()
      ctx.translate(fx + TRI.u * fw, fy + (TRI.v + 0.12) * fh)
      ctx.scale(1, 2.4)
      const g = ctx.createRadialGradient(0, 0, 0.1 * fh, 0, 0, 0.34 * fh)
      g.addColorStop(0, 'rgba(3,6,15,0)')
      g.addColorStop(1, 'rgba(3,6,15,1)')
      ctx.globalAlpha = push.veil
      ctx.fillStyle = g
      ctx.fillRect(-W * 4, -H * 4, W * 8, H * 8)
      ctx.restore()
    }
  }
  const amb = document.createElement('canvas'),
    ax = context2d(amb)
  // the light in his eyes: they open, they blaze, and it washes over his face
  function theEyes(
    f: number,
    eye: { d: number; y: number },
    fx: number,
    fy: number,
    fw: number,
    fh: number,
  ) {
    const y = fy + eye.y * fh,
      xs = [fx + (0.504 - eye.d) * fw, fx + (0.504 + eye.d) * fw]
    const blaze = ramp(f, 35, 47) * (1 - ramp(f, 60, 74)),
      burst = ramp(f, 51, 66),
      flash = ramp(f, 51, 57) * (1 - ramp(f, 57, 66))
    const glow = (
      x: number,
      rx: number,
      ry: number,
      a: number,
      col: string,
      mode: GlobalCompositeOperation,
    ) => {
      ctx.save()
      ctx.globalCompositeOperation = mode
      ctx.globalAlpha = a
      ctx.translate(x, y)
      ctx.scale(1, ry / rx)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
      g.addColorStop(0, `rgba(${col},1)`)
      g.addColorStop(0.35, `rgba(${col},.42)`)
      g.addColorStop(1, `rgba(${col},0)`)
      ctx.fillStyle = g
      ctx.fillRect(-rx, -rx, rx * 2, rx * 2)
      ctx.restore()
    }
    if (blaze > 0)
      for (const x of xs) glow(x, 0.115 * fw, 0.06 * fw, 0.75 * blaze, '96,176,255', 'color-dodge') // the light rises in the eyes themselves
    if (blaze > 0)
      for (const x of xs) {
        glow(x, 0.2 * fw, 0.12 * fw, 0.3 * blaze, '70,150,255', 'lighter') // the glow it throws on his face
        glow(
          x,
          (0.12 + 0.5 * ramp(f, 40, 56)) * fw,
          0.0055 * fw,
          0.85 * blaze * (1 - burst * 0.8),
          '150,208,255',
          'lighter',
        ) // a blade of light through each eye
      }
    if (flash > 0)
      for (const x of xs) glow(x, 0.75 * fw, 0.5 * fw, 0.16 * flash, '90,165,255', 'lighter') // and a wash of it as they reach their brightest
  }
  function fadeEdge(a: number, b: number) {
    const g = ctx.createLinearGradient(a, 0, b, 0)
    g.addColorStop(0, 'rgba(3,6,15,1)')
    g.addColorStop(1, 'rgba(3,6,15,0)')
    ctx.fillStyle = g
    ctx.fillRect(Math.min(a, b) - 1, 0, Math.abs(b - a) + 1, cv.height)
  }

  return { draw, sizeFrames }
}
