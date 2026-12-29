import { PlayIcon } from '@/components/icons/UiIcons'
import { RevealHeading } from '@/components/ui/RevealHeading'
import { asset } from '@/lib/asset'
import { prefersReducedMotion } from '@/lib/motion'

/** The words on the left, the film on the right. The engine loads and plays it; the button is for when it may not. */
export function EventFilm() {
  return (
    <div className="rec" data-reveal="film">
      <div>
        <RevealHeading id="back-h">OMG’s flagship event is back in Hosur.</RevealHeading>
      </div>
      <figure className="film" id="film">
        <video
          muted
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
        <button type="button" className="film-go" aria-label="Play the film">
          <PlayIcon />
        </button>
      </figure>
    </div>
  )
}
