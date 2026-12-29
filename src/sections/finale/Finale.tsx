import { Footer } from '@/components/layout/Footer'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { RevealHeading } from '@/components/ui/RevealHeading'
import { EVENT } from '@/data/event'
import { asset } from '@/lib/asset'

interface TempleProps {
  time: 'night' | 'dawn'
  className?: string
}

/** The temple, cut closer for phones. */
function Temple({ time, className }: TempleProps) {
  return (
    <picture>
      <source
        media="(max-width:820px),(max-aspect-ratio:9/10)"
        srcSet={asset(`img/dawn/temple-${time}-s.webp`)}
      />
      <img
        src={asset(`img/dawn/temple-${time}.webp`)}
        alt=""
        loading="lazy"
        decoding="async"
        className={className}
      />
    </picture>
  )
}

/** The dawn: pinned while the first light reaches the temple. The page ends on the ground it stands on. */
export function Finale() {
  return (
    <div className="finale" id="finale">
      <div className="fin-stage">
        <section className="dawn" id="dawn" aria-labelledby="dawn-h">
          <div className="d-scene" aria-hidden="true">
            <div className="d-temple" id="d-temple">
              <Temple time="night" />
              <Temple time="dawn" className="d-day" />
            </div>
          </div>
          <div className="dawn-copy" data-reveal="dawn">
            <RevealHeading id="dawn-h">Spend Maha Shivarathri with us</RevealHeading>
            <p>
              {EVENT.date}, {EVENT.hours},{' '}
              <span>
                {EVENT.venue}, {EVENT.city}
              </span>
            </p>
            <ButtonLink href="#passes" variant="lux" className="btn mt-[clamp(26px,3.8vh,40px)]">
              Book now
            </ButtonLink>
          </div>
        </section>
        <Footer />
      </div>
    </div>
  )
}
