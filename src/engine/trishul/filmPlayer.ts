import { asset } from '@/lib/asset'
import { $ } from '../core/dom'
import type { FrameStore } from '../hero/frameStore'
import type { Runtime } from '../core/runtime'

/** Chrome's hint about the connection; not in the standard typings. */
interface ConnectionHint {
  saveData?: boolean
  downlink?: number
}

/** The film beside the words: loads after the opening frames, plays once the light has become it, and recovers from a dropped connection. */
export function createFilmPlayer(
  { scope, reducedMotion: RM }: Runtime,
  { video, pump }: FrameStore,
) {
  const filmEl = $('#film'),
    filmV = $<HTMLVideoElement>('video', filmEl)
  if (!RM) {
    filmV.controls = false
    filmV.autoplay = false
  }
  let playing = false,
    preloaded = false
  const setPlay = (on: boolean) => {
    // the film only runs (and only loads) once the light has become it
    if (on === playing) return
    playing = on
    video.first = on && filmV.readyState < 4
    filmEl.classList.toggle('f-wait', on && filmV.readyState < 3)
    filmEl.classList.remove('f-ask')
    if (on) {
      lost = 0
      warm()
      begin()
    } else {
      filmV.pause()
      pump()
    }
  }
  let lost = 0
  const slow = () => {
    const n = (navigator as Navigator & { connection?: ConnectionHint }).connection
    return !!n && (n.saveData || (n.downlink ?? 10) < 5)
  }
  const warm = () => {
    if (!preloaded) {
      preloaded = true
      if (slow()) filmV.src = asset('video/mahayagam-2.0-light.mp4')
      filmV.preload = 'auto'
      filmV.load()
    }
  }
  const begin = () => {
    // a start that is cut short is tried again; one the browser forbids is offered as a button
    if (!playing) return
    filmV.play().catch((e: DOMException) => {
      if (!playing) return
      if (e.name === 'NotAllowedError') filmEl.classList.add('f-ask')
      else if (e.name === 'AbortError')
        scope.timeout(() => {
          if (playing && filmV.paused) begin()
        }, 400)
    })
  }
  const again = () => {
    if (++lost > 6) {
      filmEl.classList.add('f-ask')
      return
    }
    scope.timeout(() => {
      filmV.load()
      begin()
    }, 1200 * lost)
  } // the connection dropped
  scope.on(filmV, 'error', again)
  scope.on($('source:last-of-type', filmV), 'error', again)
  scope.on(filmV, 'canplay', () => {
    if (playing && filmV.paused) begin()
  })
  scope.on(filmV, 'waiting', () => {
    if (playing) filmEl.classList.add('f-wait')
  })
  scope.on(filmV, 'playing', () => {
    lost = 0
    filmEl.classList.remove('f-wait', 'f-ask')
  })
  scope.on(filmV, 'canplaythrough', () => {
    video.first = false
    video.ready = true
    pump()
  })
  scope.on($('.film-go', filmEl), 'click', () => {
    lost = 0
    filmEl.classList.remove('f-ask')
    filmEl.classList.add('f-wait')
    if (filmV.networkState === 3 || filmV.error) filmV.load()
    playing = true
    begin()
  })
  if (!RM) video.whenFramesIn.push(warm) // the opening film is in: the video comes next, long before you reach it

  return {
    el: filmEl,
    video: filmV,
    warm,
    setPlay,
    get playing() {
      return playing
    },
  }
}
