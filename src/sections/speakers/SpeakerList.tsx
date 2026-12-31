import { SPEAKERS, type Speaker } from '@/data/speakers'
import { cn } from '@/lib/cn'
import { SpeakerPhoto } from './SpeakerPhoto'

function SpeakerCard({ speaker, large }: { speaker: Speaker; large: boolean }) {
  return (
    <li
      className={cn(
        'group',
        large ? 'col-span-4 phone:col-span-full' : 'col-span-2 self-start phone:col-span-1',
      )}
    >
      <div
        className={cn(
          'relative grid place-items-center overflow-hidden rounded-[18px] bg-[radial-gradient(90%_62%_at_50%_22%,rgba(64,110,220,.42),rgba(20,44,110,.25)_55%,rgba(8,14,36,.2)),linear-gradient(180deg,#101b3d,#070b1a)] after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgba(214,224,240,.16)] group-hover:after:shadow-[inset_0_0_0_1px_rgba(242,211,139,.6)] has-[img]:[&>span]:hidden',
          large ? 'aspect-4/5 phone:aspect-square' : 'aspect-4/5',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'font-semibold tracking-[.04em] text-[rgba(242,211,139,.75)]',
            large
              ? 'text-[clamp(28.5px,3.7vw,64px)]/[1.1] phone:text-[60.5px]'
              : 'text-[clamp(23.5px,2.18vw,37px)]/[1.1]',
          )}
        >
          {speaker.initials}
        </span>
        <SpeakerPhoto
          speaker={speaker}
          alt={speaker.name}
          className="absolute inset-0 size-full object-cover object-[50%_20%]"
        />
      </div>
      <h3
        className={cn(
          'mt-4 font-semibold text-gold-bright',
          large
            ? 'text-[clamp(21px,1.76vw,30px)]/[1.2]'
            : 'text-[clamp(16px,1.22vw,21px)]/[1.2] phone:text-[14.5px]',
        )}
      >
        {speaker.name}
      </h3>
      <p className="mt-[5px] text-[13px] leading-[1.45] text-gold-line">{speaker.role}</p>
      <p className="mt-2 text-[14.5px] leading-[1.45] text-silver">{speaker.bio}</p>
    </li>
  )
}

/** The speakers as a plain list, three large and four small, for visitors who have motion switched off. */
export function SpeakerList() {
  return (
    <section
      id="speakers"
      aria-labelledby="speakers-h"
      className="relative px-gutter py-[clamp(90px,13vh,150px)]"
    >
      <h2
        id="speakers-h"
        className="text-[clamp(35.5px,4.2vw,70.5px)]/[1.1] font-semibold tracking-[-.01em] text-balance"
      >
        Meet them on stage
      </h2>
      <p className="mt-5 max-w-[26em] text-[clamp(16px,1.16vw,17.5px)] leading-[1.6] text-silver">
        They will debate faith and everyday life in the spiritual pattimandram.
      </p>
      <ul className="mt-[clamp(40px,6vh,64px)] grid grid-cols-12 items-start gap-x-[clamp(16px,1.7vw,30px)] gap-y-[clamp(40px,6vh,64px)] phone:mt-10 phone:grid-cols-2 phone:gap-x-4 phone:gap-y-[34px] [&>:nth-child(4)]:col-start-3 phone:[&>:nth-child(4)]:col-start-auto">
        {SPEAKERS.map((speaker, i) => (
          <SpeakerCard key={speaker.name} speaker={speaker} large={i < 3} />
        ))}
      </ul>
    </section>
  )
}
