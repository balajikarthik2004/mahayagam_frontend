import { PlayIcon } from '@/components/icons/UiIcons'
import { RevealHeading } from '@/components/ui/RevealHeading'
import { asset } from '@/lib/asset'
import { prefersReducedMotion } from '@/lib/motion'

/** Play, seek, sound and full screen. With motion switched off, the browser's own controls are there instead. */
function FilmControls() {
  return (
    <div className="film-ui" role="group" aria-label="Video controls">
      <button type="button" className="film-btn" data-f="toggle" aria-label="Play or pause">
        <svg className="ic-play" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5.5v13l11-6.5z" />
        </svg>
        <svg className="ic-pause" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" />
        </svg>
      </button>
      <input
        type="range"
        className="film-seek"
        min="0"
        max="1000"
        defaultValue="0"
        step="1"
        aria-label="Seek video"
      />
      <span className="film-time">0:00 / 0:00</span>
      <button type="button" className="film-btn" data-f="mute" aria-label="Mute or unmute">
        <svg className="ic-sound i-line" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4" />
        </svg>
        <svg className="ic-muted i-line" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6" />
        </svg>
      </button>
      <button type="button" className="film-btn" data-f="full" aria-label="Full screen">
        <svg className="i-line" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        </svg>
      </button>
    </div>
  )
}

/** The words on the left, the film on the right. It plays, with sound, when asked to. The engine works the controls. */
export function EventFilm() {
  return (
    <div className="rec" data-reveal="film">
      <div>
        <RevealHeading id="back-h">OMG’s flagship event is back in Hosur.</RevealHeading>
      </div>
      <figure className="film" id="film">
        <video
          loop
          playsInline
          controls={prefersReducedMotion}
          preload="none"
          poster={asset('video/mahayagam-2.0.jpg')}
          aria-label="Mahayagam film"
        >
          <source
            src={asset('video/mahayagam-2.0-light.mp4')}
            type="video/mp4"
            media="(max-width:820px)"
          />
          <source src={asset('video/mahayagam-2.0-web.mp4')} type="video/mp4" />
        </video>
        {!prefersReducedMotion && (
          <>
            <button type="button" className="film-go" aria-label="Play the film">
              <PlayIcon />
            </button>
            <FilmControls />
          </>
        )}
      </figure>
    </div>
  )
}
