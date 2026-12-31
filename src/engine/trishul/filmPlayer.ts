import { asset } from '@/lib/asset'
import { $ } from '../core/dom'
import type { FrameStore } from '../hero/frameStore'
import type { Runtime } from '../core/runtime'

/** Chrome's hint about the connection; not in the standard typings. */
interface ConnectionHint {
  saveData?: boolean
  downlink?: number
}

const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** The film beside the words: loads after the opening frames, plays with sound when asked, stops when you scroll away, and recovers from a dropped connection. */
export function createFilmPlayer(
  { scope, reducedMotion: RM }: Runtime,
  { video, pump }: FrameStore,
) {
  const filmEl = $('#film'),
    filmV = $<HTMLVideoElement>('video', filmEl)
  let playing = false,
    preloaded = false,
    seeking = false,
    lost = 0

  const slow = () => {
    const n = (navigator as Navigator & { connection?: ConnectionHint }).connection
    return !!n && (n.saveData || (n.downlink ?? 10) < 5)
  }
  const warm = () => {
    if (preloaded) return
    preloaded = true
    if (slow()) filmV.src = asset('video/mahayagam-2.0-light.mp4')
    filmV.preload = 'auto'
    filmV.load()
  }
  /** Back to the poster's button. */
  const rest = () => {
    playing = false
    video.first = false
    filmEl.classList.remove('f-wait', 'f-play')
    filmEl.classList.add('f-ask')
  }
  /** The film never starts by itself; the scene only stops it when you scroll away. */
  const setPlay = (on: boolean) => {
    if (on || !playing) return
    rest()
    filmV.pause()
    pump()
  }
  const begin = () => {
    if (!playing) return
    filmV.play().catch((e: DOMException) => {
      if (!playing) return
      if (e.name === 'NotAllowedError') {
        // no sound allowed: without it, then
        if (filmV.muted) return rest()
        filmV.muted = true
        begin()
      } else if (e.name === 'AbortError')
        scope.timeout(() => {
          if (playing && filmV.paused) begin()
        }, 400)
    })
  }

  if (!RM) {
    const seek = $<HTMLInputElement>('.film-seek', filmEl),
      time = $('.film-time', filmEl)
    const paint = () => {
      const { duration, currentTime } = filmV
      const done = duration > 0 ? currentTime / duration : 0
      seek.value = String(Math.round(done * 1000))
      seek.style.setProperty('--p', `${(done * 100).toFixed(2)}%`)
      seek.setAttribute('aria-valuetext', clock(currentTime))
      time.textContent = `${clock(currentTime)} / ${clock(duration)}`
      filmEl.classList.toggle('f-mute', filmV.muted)
    }
    const toggle = () => {
      if (playing) return setPlay(false)
      lost = 0
      video.first = filmV.readyState < 4
      filmEl.classList.remove('f-ask')
      filmEl.classList.toggle('f-wait', filmV.readyState < 3)
      warm()
      if (filmV.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || filmV.error) filmV.load()
      playing = true
      begin()
    }
    const again = () => {
      // the connection dropped
      if (!playing) return
      if (++lost > 6) return rest()
      scope.timeout(() => {
        filmV.load()
        begin()
      }, 1200 * lost)
    }

    filmV.controls = false
    filmV.autoplay = false
    filmEl.classList.add('f-ask')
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
      filmEl.classList.add('f-play')
      paint()
    })
    // stopped from outside, by a headset or the browser
    scope.on(filmV, 'pause', () => {
      if (playing && !seeking) rest()
    })
    scope.on(filmV, 'timeupdate', () => {
      if (!seeking) paint()
    })
    scope.on(filmV, 'loadedmetadata', paint)
    scope.on(filmV, 'volumechange', paint)
    scope.on(filmV, 'canplaythrough', () => {
      video.first = false
      video.ready = true
      pump()
    })
    scope.on($('.film-go', filmEl), 'click', toggle)
    scope.on(filmV, 'click', toggle)
    scope.on($('[data-f="toggle"]', filmEl), 'click', toggle)
    scope.on($('[data-f="mute"]', filmEl), 'click', () => {
      filmV.muted = !filmV.muted
    })
    scope.on($('[data-f="full"]', filmEl), 'click', () => {
      const phone = filmV as HTMLVideoElement & { webkitEnterFullscreen?: () => void }
      if (document.fullscreenElement) void document.exitFullscreen()
      else if (filmEl.requestFullscreen) void filmEl.requestFullscreen()
      else phone.webkitEnterFullscreen?.() // an iPhone only shows the video itself
    })
    scope.on(seek, 'input', () => {
      seeking = true
      if (filmV.duration > 0) filmV.currentTime = filmV.duration * (Number(seek.value) / 1000)
      paint()
    })
    scope.on(seek, 'change', () => {
      seeking = false
    })
    paint()
    video.whenFramesIn.push(warm) // the opening film is in: the video comes next, long before you reach it
  }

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
