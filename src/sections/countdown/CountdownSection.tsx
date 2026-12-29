import { EventFilm } from './EventFilm'
import { Timer } from './Timer'

/** Back in Hosur: the trishula crosses the stage, and its light becomes the film beside the words. */
export function CountdownSection() {
  return (
    <section className="count" id="countdown" aria-labelledby="back-h">
      <div className="count-stage">
        <canvas id="trishul" aria-hidden="true" />
        <Timer />
        <EventFilm />
      </div>
    </section>
  )
}
