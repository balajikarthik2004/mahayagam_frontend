import { SPEAKERS } from '@/data/speakers'
import { asset } from '@/lib/asset'
import { SpeakerPhoto } from './SpeakerPhoto'

const TRIOS = [SPEAKERS.slice(0, 3), SPEAKERS.slice(3, 6)]

/** The speakers in a temple courtyard at night: it holds still while three, then the other three, are there. */
export function SpeakerStage() {
  return (
    <section className="meet" id="meet" aria-labelledby="meet-h">
      <i id="speakers" aria-hidden="true" />
      <div className="meet-stage">
        <picture className="meet-set" aria-hidden="true">
          <source
            media="(max-aspect-ratio:9/10)"
            srcSet={asset('img/speakers/night-stage-tall.webp')}
          />
          <img
            src={asset('img/speakers/night-stage-wide.webp')}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div className="s3">
          <h2 id="meet-h">Meet them on stage</h2>
          <div className="trios">
            {TRIOS.map((trio) => (
              <ul key={trio[0].name} className="trio">
                {trio.map((speaker) => (
                  <li key={speaker.name} className="who" data-i={speaker.initials}>
                    <SpeakerPhoto speaker={speaker} />
                    <b>{speaker.name}</b>
                    <small>{speaker.role}</small>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
