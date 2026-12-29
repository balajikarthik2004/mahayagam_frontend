import type { ReactNode } from 'react'
import { FactIcon, type FactIconName } from '@/components/icons/FactIcon'
import { AddToCalendarIcon } from '@/components/icons/UiIcons'
import { EVENT } from '@/data/event'
import { calendarLink } from '@/lib/calendar'

function Fact({ icon, name, children }: { icon: FactIconName; name: string; children: ReactNode }) {
  return (
    <div className="fact">
      <dt className="block text-[13.5px] tracking-[.04em] text-gold-line text-halo">
        <FactIcon name={icon} className="f-ico" />
        {name}
      </dt>
      <dd className="mt-1 max-w-[24em] text-[16.5px] leading-[1.5] text-balance text-[#D8DEEA] text-halo">
        {children}
      </dd>
    </div>
  )
}

/** When, where and food, each with its gold mark. */
export function Facts() {
  return (
    <dl className="facts mt-[clamp(34px,5vh,56px)]">
      <Fact icon="when" name="When">
        {/* the date itself never breaks over two lines */}
        {EVENT.date.replace(/(\d+) (\w+) (\d+)$/, '$1\u00A0$2\u00A0$3')}, {EVENT.hours}
        <a
          {...calendarLink}
          className="mt-3 flex w-fit items-center gap-[9px] rounded-full py-[9px] pr-4 pl-[13px] text-[13.5px] text-gold-soft shadow-[inset_0_0_0_1px_rgba(242,211,139,.32)] [text-shadow:none] [transition:background_.5s_var(--ease-soft),box-shadow_.5s_var(--ease-soft),color_.4s] hover:bg-[rgba(242,211,139,.1)] hover:text-[#FBE9BE] hover:shadow-[inset_0_0_0_1px_rgba(242,211,139,.75)] focus-visible:outline-offset-3 focus-visible:outline-gold-soft"
        >
          <AddToCalendarIcon className="size-[17px]" />
          Add to calendar
        </a>
      </Fact>
      <Fact icon="where" name="Where">
        {EVENT.venue}, {EVENT.city}
      </Fact>
      <Fact icon="food" name="Food">
        Vegetarian dinner, 7:30 PM to 8:15 PM
      </Fact>
    </dl>
  )
}
