import { PassIcon } from '@/components/icons/PassIcon'
import { Button } from '@/components/ui/Button'
import type { Pass, PassId } from '@/data/passes'
import { cn } from '@/lib/cn'
import { formatRupees } from '@/lib/format'
import { followPointer } from '@/lib/pointerGlow'

interface PassCardProps {
  pass: Pass
  onBook: (id: PassId) => void
}

/** A pass, cut like a ticket: an emblem, the name and price above a perforation, what it includes below. */
export function PassCard({ pass, onBook }: PassCardProps) {
  const { id, name, price, includes, recommended = false } = pass
  return (
    <article
      className={cn('pass', recommended && 'feat')}
      aria-labelledby={`pass-${id}`}
      onPointerMove={followPointer}
    >
      {recommended && <p className="tag">Recommended</p>}
      <div className="pass-top">
        <PassIcon name={id} className="pass-ico" />
        <h3
          id={`pass-${id}`}
          className="text-[clamp(25px,1.93vw,33.5px)]/[1.1] font-semibold tracking-[.005em] text-gold-bright"
        >
          {name}
        </h3>
        <p className="mt-3.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="amt text-[clamp(32px,2.6vw,43.5px)]/[1.2] font-semibold tracking-[.01em]">
            {formatRupees(price).replace('₹', '₹\u2009')}
          </span>
          <span className="text-[14px] text-silver">per person</span>
        </p>
      </div>
      <div className="flex flex-1 flex-col px-[34px] pt-7 pb-[34px] stacked:px-[26px] stacked:pt-6 stacked:pb-7">
        <ul className="mb-9 grid gap-3.5">
          {includes.map((item) => (
            <li key={item} className="pl-7 text-[15.5px] leading-[1.5] text-mist">
              {item}
            </li>
          ))}
        </ul>
        <Button
          variant={recommended ? 'lux' : 'glass'}
          size="block"
          className="mt-auto"
          onClick={() => onBook(id)}
        >
          Book {name}
        </Button>
      </div>
    </article>
  )
}
