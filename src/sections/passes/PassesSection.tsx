import { SectionHeading } from '@/components/ui/SectionHeading'
import { EVENT } from '@/data/event'
import { PASSES, type PassId } from '@/data/passes'
import { PassCard } from './PassCard'

/** Three passes, with Shiva's trishul standing in gold behind the one we recommend. */
export function PassesSection({ onBook }: { onBook: (id: PassId) => void }) {
  return (
    <section className="passes" id="passes" aria-labelledby="passes-h">
      <div className="passes-head max-w-[620px]" data-reveal="">
        <SectionHeading id="passes-h">Book your pass</SectionHeading>
        <p className="mt-5 max-w-[31em] text-[clamp(16px,1.16vw,17.5px)] leading-[1.6] text-silver">
          Every pass is valid for the full night, from {EVENT.hours}. We will send your pass on
          WhatsApp.
        </p>
      </div>
      <div className="pass-stage" id="pass-stage">
        <div className="pass-trishul" id="pass-trishul" aria-hidden="true">
          <i />
          <canvas />
          <b />
        </div>
        <div className="pass-grid">
          {PASSES.map((pass) => (
            <PassCard key={pass.id} pass={pass} onBook={onBook} />
          ))}
        </div>
      </div>
    </section>
  )
}
