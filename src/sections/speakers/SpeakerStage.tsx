import { SPEAKERS, type Speaker } from '@/data/speakers'
import { asset } from '@/lib/asset'
import { cn } from '@/lib/cn'
import { SpeakerPhoto } from './SpeakerPhoto'

const GROUPS = [SPEAKERS.slice(0, 3), SPEAKERS.slice(3)]

/** One speaker. The words about them open when the card is pointed at, focused or tapped. */
function SpeakerCard({ speaker }: { speaker: Speaker }) {
  return (
    <li
      className={cn('who', speaker.fullPhoto && 'full-photo')}
      tabIndex={0}
      data-i={speaker.initials}
    >
      <span className="who-sheen" aria-hidden="true" />
      {speaker.badge && <span className="who-badge">{speaker.badge}</span>}
      <SpeakerPhoto speaker={speaker} />
      <div className="who-info">
        <b>{speaker.name}</b>
        <em className="who-role">{speaker.role}</em>
        <div className="who-more">
          <div>
            <span className="who-line" aria-hidden="true" />
            <small>{speaker.bio}</small>
          </div>
        </div>
      </div>
    </li>
  )
}

/** The speakers in a temple courtyard at night: it holds still while the first three, then the other four, are there. */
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
          <p className="meet-kicker">Featured Guests &amp; Speakers</p>
          <h2 id="meet-h">
            Meet them <em>on stage.</em>
          </h2>
          <div className="meet-dots" aria-hidden="true">
            <i className="on" />
            <i />
          </div>
          <div className="trios">
            {GROUPS.map((group) => (
              <ul key={group[0].name} className={cn('trio', group.length === 4 && 'four')}>
                {group.map((speaker) => (
                  <SpeakerCard key={speaker.name} speaker={speaker} />
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
