import { useState } from 'react'
import { ArrowRightIcon } from '@/components/icons/UiIcons'
import { PartnerEmblem } from '@/components/icons/PartnerEmblem'
import { Button } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { PARTNER_TIERS } from '@/data/partners'
import { SponsorDialog } from './SponsorDialog'

/** The two golds the emblems and the brush stroke are drawn in. */
function GoldInk() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="emb-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBEBC4" />
          <stop offset=".55" stopColor="#E9C47C" />
          <stop offset="1" stopColor="#C9954A" />
        </linearGradient>
        <linearGradient id="brush-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#C9954A" />
          <stop offset=".35" stopColor="#F6DC9C" />
          <stop offset=".7" stopColor="#E7BE72" />
          <stop offset="1" stopColor="#F8E6B8" stopOpacity=".2" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** A stroke of a gold brush. The engine lays it under the last word of the heading. */
function BrushStroke() {
  return (
    <svg
      id="pt-brush"
      className="pt-brush"
      viewBox="0 0 300 32"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M3 24C52 15 128 11 297 3 210 12 132 19 46 27 26 29 10 29 3 24Z" />
      <path
        className="dry"
        d="M18 22.6C82 15.6 160 11.4 268 6.4M24 26.2C92 19.6 154 15.6 236 11.2"
      />
    </svg>
  )
}

/** Sponsorship: what the night offers a brand, then five ways in, each with an emblem of Shiva's drawn in gold. */
export function PartnersSection() {
  const [tier, setTier] = useState(PARTNER_TIERS[0])
  const [asking, setAsking] = useState(false)

  return (
    <section className="partners" id="partners" aria-labelledby="partners-h">
      <GoldInk />
      <div className="pt-top max-w-[min(62%,900px)] stacked:max-w-none">
        <div className="pt-head" data-reveal="">
          <p className="mb-4 flex items-center gap-[18px] text-[13px] leading-[1.6] font-medium tracking-[.2em] text-gold-line uppercase after:h-px after:w-[clamp(60px,7vw,110px)] after:bg-linear-[90deg,rgba(242,211,139,.8),rgba(242,211,139,0)]">
            Sponsorship
          </p>
          <div className="pt-title">
            <SectionHeading id="partners-h">Sponsor the event</SectionHeading>
            <BrushStroke />
          </div>
          <p className="mt-[22px] max-w-[33em] text-[clamp(16px,1.16vw,17.5px)] leading-[1.6] text-silver text-halo">
            Show your brand to devotees, families and young people from Hosur and Bengaluru, at the
            event and in our ads before it.
          </p>
        </div>
      </div>
      <div className="pt-pick">
        <fieldset className="tiers">
          <legend className="sr-only">Interested in</legend>
          {PARTNER_TIERS.map((option) => (
            <label key={option.name} className="tier">
              <input
                type="radio"
                name="tier"
                value={option.name}
                checked={option === tier}
                onChange={() => setTier(option)}
              />
              <i className={`emb ${option.motion}`} aria-hidden="true">
                <PartnerEmblem name={option.emblem} />
              </i>
              <b>{option.name}</b>
              <span>{option.text}</span>
            </label>
          ))}
        </fieldset>
        <div className="rise relative mt-[clamp(36px,5.5vh,60px)] flex justify-center max-[640px]:mt-2">
          <Button
            variant="gold"
            className="group min-h-[60px] gap-3.5 pr-8 pl-[38px] tracking-[.015em] max-[640px]:w-full"
            onClick={() => setAsking(true)}
          >
            Ask for sponsor details
            <ArrowRightIcon className="size-5 [transition:transform_.6s_var(--ease-soft)] group-hover:[transform:translateX(4px)]" />
          </Button>
        </div>
      </div>
      <SponsorDialog tier={tier} open={asking} onClose={() => setAsking(false)} />
    </section>
  )
}
