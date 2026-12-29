import { ProgrammeIcon } from '@/components/icons/ProgrammeIcon'
import { RevealHeading } from '@/components/ui/RevealHeading'
import { PROGRAMME, type ProgrammeEvent } from '@/data/programme'

/** One event on the way of the moon. The line about it shows here on a phone, and below the moon elsewhere. */
function EventStop({ event }: { event: ProgrammeEvent }) {
  return (
    <li>
      <button type="button">
        <span className="nt-ic">
          <ProgrammeIcon name={event.icon} />
        </span>
        <time>{event.time}</time>
        <b>{event.title}</b>
        <small>
          <span>{event.text}</span>
        </small>
      </button>
    </li>
  )
}

/**
 * A journey through the night: the moon is drawn across the sky from 6 PM to 6 AM, and each event lights up as it
 * gets there. The engine reads the events from this markup and moves the moon.
 */
export function ProgrammeSection() {
  const first = PROGRAMME[0]
  return (
    <section className="night" id="night" aria-labelledby="night-h">
      <span className="anchor" id="programme" />
      <div className="night-stage">
        <div className="nt-sky" aria-hidden="true">
          <i className="dusk" />
          <i className="deep" />
          <i className="dawn-l" />
        </div>
        <canvas className="nt-wave" aria-hidden="true" />
        <div className="night-head" data-reveal="night">
          <RevealHeading id="night-h">Programme</RevealHeading>
          <p>
            <span className="by-scroll">Scroll through the night. </span>
            Drag the moon, or tap an event.
          </p>
        </div>
        <div className="nt-path">
          <svg className="nt-line" aria-hidden="true">
            <path />
            <path className="lit" />
          </svg>
          <ol id="events">
            {PROGRAMME.map((event) => (
              <EventStop key={event.time} event={event} />
            ))}
          </ol>
          <div
            className="nt-moon"
            role="slider"
            tabIndex={0}
            aria-label="Time of the night"
            aria-valuemin={1}
            aria-valuemax={PROGRAMME.length}
            aria-valuenow={1}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" />
          </div>
        </div>
        <div className="nt-now">
          <time>{first.time}</time>
          <h3>{first.title}</h3>
          <p>{first.text}</p>
        </div>
        <p className="nt-note">Timings may change. The bhajan jamming time will be added soon.</p>
      </div>
    </section>
  )
}
