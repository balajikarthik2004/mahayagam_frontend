import { useRef } from 'react'
import { DateIcon, PlaceIcon } from '@/components/icons/UiIcons'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EVENT, HIGHLIGHTS } from '@/data/event'
import { useHighlightThread } from '@/hooks/useHighlightThread'
import { cssVars } from '@/lib/cssVars'

const META_ICON = 'absolute top-1/2 left-0 size-[26px] -translate-y-1/2 text-gold tall:size-5'
const META_TEXT =
  'relative pl-[38px] text-[14px] leading-[1.45] text-silver tall:pl-[25px] tall:text-[12.5px]'
const META_TITLE =
  'block text-[clamp(14.5px,1vw,16.5px)] font-medium text-ash tall:text-[min(3.35vw,14px)] tall:tracking-[-.025em] tall:whitespace-nowrap'

/** The first screen: the name, the five events, when and where. `--d` is when each line rises. */
function FirstScreen() {
  const highlights = useRef<HTMLUListElement>(null)
  useHighlightThread(highlights)

  return (
    <div className="first" id="first">
      <h1 className="ttl" id="ttl">
        <span className="ln">
          <span style={cssVars({ '--d': '1.2s' })}>Mahayagam</span>
        </span>{' '}
        <span className="ln">
          <span style={cssVars({ '--d': '1.35s' })}>2.0</span>
        </span>
      </h1>
      <div className="s s1" data-in="-1" data-out="3">
        <p
          className="lead text-[clamp(16px,min(1.28vw,2.4vh),22px)]/[1.25] font-semibold text-balance text-ash [text-shadow:0_1px_14px_rgba(3,6,15,.9)]"
          style={cssVars({ '--d': '1.5s' })}
        >
          Experience devotion like never before this Maha Shivarathri
        </p>
        <ul ref={highlights} className="hl" style={cssVars({ '--d': '1.6s' })}>
          {HIGHLIGHTS.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <div
          className="row flex w-full items-center justify-between gap-[clamp(28px,4vw,64px)] border-t border-[rgba(243,207,138,.38)] pt-[clamp(14px,2.2vh,24px)] tall:flex-col tall:items-stretch tall:gap-[clamp(14px,2.2vh,22px)] tall:pt-[clamp(12px,2vh,20px)]"
          style={cssVars({ '--d': '1.75s' })}
        >
          <div className="flex gap-[clamp(32px,3.6vw,60px)] text-left tall:justify-between tall:gap-3.5">
            <p className={META_TEXT}>
              <DateIcon className={META_ICON} />
              <b className={META_TITLE}>{EVENT.date}</b>
              {EVENT.hours}
            </p>
            <p
              className={`${META_TEXT} before:absolute before:inset-y-1 before:left-[clamp(-30px,-1.8vw,-16px)] before:w-px before:bg-line tall:before:-left-2`}
            >
              <PlaceIcon className={META_ICON} />
              <b className={META_TITLE}>{EVENT.venue}</b>
              {EVENT.city}
            </p>
          </div>
          <ButtonLink
            href="#passes"
            className="min-h-[46px] px-[26px] text-[15px]/[1] tall:min-h-12 tall:w-full tall:max-w-[420px] tall:self-center"
          >
            Book now
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}

/** Shiva among the stars: the words at the end of the film. `data-in` is the frame at which they are up. */
function LastScreen() {
  return (
    <div className="s s4" data-in="112">
      <p className="line">
        <span className="ln">
          <span>Join us for a full night</span>
        </span>{' '}
        <span className="ln">
          <span>of prayer and music.</span>
        </span>
      </p>
      <div className="mt-[clamp(20px,2.4vw,30px)] flex flex-wrap items-center gap-x-7 gap-y-3.5 border-t border-line pt-[22px] tall:pt-[18px]">
        <p className="mr-auto text-[16px] text-silver tall:text-[14.5px]">
          <b className="font-medium text-ash">{EVENT.date}</b>, {EVENT.hours}, {EVENT.venue},{' '}
          {EVENT.city}
        </p>
        <div className="flex flex-wrap gap-3 tall:w-full">
          <ButtonLink href="#passes" className="tall:flex-1 tall:px-3.5">
            Book now
          </ButtonLink>
          <ButtonLink href="#programme" variant="ghost" className="tall:flex-1 tall:px-3.5">
            See the programme
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}

/** One continuous shot, scrubbed by the scroll: his eyes open, and the camera draws back to the stars. */
export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="pin" id="pin">
        <div className="stage">
          <div
            className="media"
            role="img"
            aria-label="Lord Shiva with eyes closed, three lines of sacred ash and a silver trishul on his forehead. As you scroll, his eyes open and he is seen in meditation among the stars."
          >
            <canvas id="frames" />
            <canvas id="dust" />
            <div className="lamp" id="lamp" />
          </div>
          <div className="shade" />
          <div className="copy">
            <div className="veil" id="veil" />
            <FirstScreen />
            <LastScreen />
          </div>
          <div
            id="cue"
            aria-hidden="true"
            className="absolute top-1/2 right-gutter z-3 grid animate-[fade_1s_2.6s_both] justify-items-center gap-3.5 text-[12px] tracking-[.14em] text-silver [transition:opacity_.5s] [writing-mode:vertical-rl] still:hidden tall:hidden"
          >
            Scroll
            <i className="block h-16 w-px animate-drip bg-linear-[var(--color-ash),transparent]" />
          </div>
          <div
            aria-hidden="true"
            className="prog absolute inset-x-0 bottom-0 z-3 h-px bg-[rgba(238,242,248,.08)]"
          >
            <i id="prog" className="block h-full origin-left [transform:scaleX(0)] bg-silver" />
          </div>
        </div>
      </div>
    </section>
  )
}
