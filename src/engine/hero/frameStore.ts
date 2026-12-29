import { asset } from '@/lib/asset'
import type { Runtime } from '../core/runtime'
import { N, tall } from './film'

export function createFrameStore({ scope, reducedMotion: RM }: Runtime) {
  // phones get a lighter, centre-cropped set: source x 422..1498 of the 1920 frame
  const SET = tall()
    ? { dir: 'm', n: 96, sx: 422 / 1920, sw: 1076 / 1920 }
    : { dir: 'd', n: 192, sx: 0, sw: 1 }
  const imgs: (CanvasImageSource | null)[] = new Array(SET.n).fill(null),
    ok = new Uint8Array(SET.n)

  /** `dirty`: something changed, draw again. `shown`: the frame on screen, -1000 before the first. */
  const state = { dirty: true, shown: -1e3 }

  const poster = new Image()
  poster.onload = () => {
    state.dirty = true
  }
  poster.src = asset('img/hero/poster.jpg')
  function nearest(i: number, has: ArrayLike<unknown> = ok) {
    for (let d = 0; d < SET.n; d++) {
      if (i - d >= 0 && has[i - d]) return i - d
      if (i + d < SET.n && has[i + d]) return i + d
    }
    return -1
  }
  const OFF = location.protocol !== 'file:' && 'createImageBitmap' in window // opened as a file, the browser can't fetch: plain images instead
  const blobs: (Blob | null)[] = new Array(SET.n).fill(null),
    decoding = new Set<number>(),
    AHEAD = 8,
    KEEP = 14,
    END = SET.n - 1
  let want = 0
  function decode(k: number) {
    const blob = blobs[k]
    if (k < 0 || k > END || ok[k] || !blob || decoding.has(k)) return
    decoding.add(k)
    createImageBitmap(blob).then(
      (b) => {
        decoding.delete(k)
        if (Math.abs(k - want) > KEEP && k !== END && k !== nearest(want, blobs)) {
          b.close()
          return
        } // the scroll has moved on
        imgs[k] = b
        ok[k] = 1
        if (Math.abs(k - want) <= Math.abs(state.shown - want)) state.dirty = true
      },
      () => {
        decoding.delete(k)
        blobs[k] = null
      },
    )
  }
  function around(i: number) {
    if (!OFF) return
    want = i
    const nb = nearest(i, blobs)
    for (let k = 0; k < END; k++)
      if (ok[k] && Math.abs(k - i) > KEEP && k !== nb) {
        const old = imgs[k]
        if (old instanceof ImageBitmap) old.close()
        imgs[k] = null
        ok[k] = 0
      }
    if (nb >= 0) decode(nb)
    for (let d = 1; d <= AHEAD; d++) {
      decode(i + d)
      decode(i - d)
    }
    decode(END) // always ready: the hand-off depends on it
  }
  // load coarse to fine, so scrubbing works before every frame has arrived
  // phones use the narrow cut of the film, which loses the outer corners of the open eyes: for those frames they take the wide one
  const isWide = (k: number) => {
    const f = (k / (SET.n - 1)) * (N - 1)
    return SET.dir === 'm' && f > 12 && f < 62
  }
  const frameSrc = (i: number) =>
    asset(
      isWide(i)
        ? `img/hero/d/f${String(Math.round((i / (SET.n - 1)) * (N - 1))).padStart(3, '0')}.webp`
        : `img/hero/${SET.dir}/f${String(i).padStart(3, '0')}.webp`,
    )
  const order = [SET.n - 1],
    seen = new Set(order) // the last frame first: the hand-off depends on it
  ;[16, 8, 4, 2, 1].forEach((st) => {
    for (let i = 0; i < SET.n; i += st)
      if (!seen.has(i)) {
        seen.add(i)
        order.push(i)
      }
  })
  let qi = 0,
    active = 0
  const missed: Record<number, number> = {}
  /** The film further down the page shares the connection with these frames. */
  const video = {
    /** Someone is waiting for the video, so the frames make room. */
    first: false,
    ready: false,
    /** What to do once there are enough frames to scroll through. */
    whenFramesIn: [] as (() => void)[],
  }
  function pump() {
    if (!scope.active) return
    if (qi >= 48) video.whenFramesIn.splice(0).forEach((f) => f()) // enough frames to scroll through: the video starts loading, and the rest follow behind it
    while (!video.first && active < (qi >= 48 && !video.ready ? 2 : 6) && qi < order.length) {
      const i = order[qi++]
      active++
      if (OFF) {
        fetch(frameSrc(i))
          .then((r) => {
            if (!r.ok) throw new Error(`Frame ${i}: ${r.status}`)
            return r.blob()
          })
          .then(
            (b) => {
              blobs[i] = b
              if (i === END || Math.abs(i - want) <= AHEAD || nearest(want, blobs) === i) decode(i)
            },
            () => {
              if ((missed[i] = (missed[i] || 0) + 1) < 5)
                scope.timeout(() => {
                  order.push(i)
                  pump()
                }, 900 * missed[i])
            },
          )
          .then(() => {
            active--
            pump()
          })
        continue
      }
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => {
        imgs[i] = im
        ok[i] = 1
        active--
        state.dirty = true
        pump()
      }
      im.onerror = () => {
        active--
        pump()
      }
      im.src = frameSrc(i)
    }
  }
  if (!RM) {
    if (document.readyState === 'complete') scope.timeout(pump, 150)
    else scope.on(window, 'load', () => scope.timeout(pump, 150))
  }

  return { SET, OFF, imgs, blobs, poster, state, video, nearest, around, isWide, pump }
}
export type FrameStore = ReturnType<typeof createFrameStore>
