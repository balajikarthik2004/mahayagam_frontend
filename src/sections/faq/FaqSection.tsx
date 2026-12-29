import { ChatIcon } from '@/components/icons/UiIcons'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { CONTACT } from '@/data/event'
import { QUESTIONS } from '@/data/faq'
import { cssVars } from '@/lib/cssVars'
import { followPointer } from '@/lib/pointerGlow'
import { Facts } from './Facts'

/** The facts on the left; the answers on the right, one open at a time. `--n` is each row's turn to arrive. */
export function FaqSection() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-h">
      <div>
        <div className="faq-head" data-reveal="">
          <SectionHeading id="faq-h">Common questions</SectionHeading>
        </div>
        <Facts />
      </div>
      <div className="qa">
        {QUESTIONS.map(({ question, answer }, i) => (
          <details
            key={question}
            name="faq"
            open={i === 0}
            style={cssVars({ '--n': i })}
            onPointerMove={followPointer}
          >
            <summary>
              <span>{question}</span>
              <i aria-hidden="true" />
            </summary>
            <div className="ans">
              <p>{answer}</p>
            </div>
          </details>
        ))}
        <div
          className="faq-ask mt-[34px] flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 pt-[22px]"
          style={cssVars({ '--n': QUESTIONS.length })}
        >
          <p className="text-[clamp(17px,1.34vw,20px)]/[1.2] font-semibold text-ash text-halo">
            Still have a question?
          </p>
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full pr-[22px] pl-[18px] text-[14.5px] text-gold-soft shadow-[inset_0_0_0_1px_rgba(242,211,139,.38)] [transition:background_.5s_var(--ease-soft),box-shadow_.5s_var(--ease-soft),color_.4s,transform_.5s_var(--ease-soft)] hover:bg-[rgba(242,211,139,.1)] hover:text-[#FBE9BE] hover:shadow-[inset_0_0_0_1px_rgba(242,211,139,.8),0_0_0_6px_rgba(242,211,139,.06)] focus-visible:outline-offset-3 focus-visible:outline-gold-soft active:[transform:scale(.97)]"
          >
            <ChatIcon className="size-[19px]" />
            Ask us on WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
