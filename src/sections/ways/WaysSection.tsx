import { WayIcon } from '@/components/icons/WayIcon'
import { DayIcon, LotusIcon } from '@/components/icons/UiIcons'
import { RevealHeading } from '@/components/ui/RevealHeading'
import { WAYS } from '@/data/ways'
import { asset } from '@/lib/asset'
import { prefersReducedMotion } from '@/lib/motion'

/** The ring of gold dust round the picture. */
function GoldRing() {
  return (
    <div className="ways-ring" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <ellipse cx="50" cy="50" rx="50" ry="50" strokeWidth="1" opacity=".28" />
        <ellipse
          cx="50"
          cy="50"
          rx="50"
          ry="50"
          strokeWidth="2.2"
          strokeDasharray="0 6 0 11 0 5 0 17 0 8"
          opacity=".9"
        />
        <ellipse
          cx="50"
          cy="50"
          rx="50.6"
          ry="50.7"
          strokeWidth="1.5"
          strokeDasharray="0 23 0 9 0 31"
          opacity=".7"
        />
        <ellipse
          cx="50"
          cy="50"
          rx="49.4"
          ry="49.3"
          strokeWidth="1.3"
          strokeDasharray="0 14 0 29 0 19"
          opacity=".6"
        />
      </svg>
    </div>
  )
}

/** The five pictures. The engine draws them, with depth, on the canvas in front, where the browser has WebGL 2. */
function Pictures() {
  return (
    <figure className="deva">
      {WAYS.map(({ title, image, alt }) => (
        <img
          key={title}
          src={asset(`img/ways/${image}`)}
          width="1920"
          height="1080"
          alt={alt}
          decoding="async"
        />
      ))}
      {!prefersReducedMotion && <canvas aria-hidden="true" />}
    </figure>
  )
}

/** What you can do there: a picture for each of the five, in one gold frame, changing as you scroll. */
export function WaysSection() {
  return (
    <section className="ways" id="ways" aria-labelledby="ways-h">
      <div className="ways-stage">
        <div className="ways-sky" aria-hidden="true">
          <i className="l-gold" />
          <i className="l-rays" />
          <i className="l-blue" />
          <i className="l-violet" />
          <i className="l-sun" />
        </div>
        <GoldRing />
        <Pictures />
        <div className="ways-panel">
          <div className="ways-head" data-reveal="ways">
            <div className="ways-orn" aria-hidden="true">
              <LotusIcon />
            </div>
            <RevealHeading id="ways-h">What you can do there</RevealHeading>
            <p className="ways-count">
              <DayIcon />
              {WAYS.length} events on this day
            </p>
          </div>
          <div className="ways-side">
            <ol className="ways-list" id="ways-list">
              {WAYS.map(({ title, text, icon }) => (
                <li key={title}>
                  <WayIcon name={icon} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="ways-beads">
              {WAYS.map(({ title }) => (
                <button key={title} type="button" aria-label={title}>
                  <i />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
