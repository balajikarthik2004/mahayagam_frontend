import { useState } from 'react'
import { MinusIcon, PlusIcon } from '@/components/icons/UiIcons'
import { cn } from '@/lib/cn'

interface QuantityStepperProps {
  value: number
  max: number
  labelledBy: string
  onChange: (value: number) => void
}

const STEP =
  'grid size-[38px] place-items-center rounded-full text-ash [transition:background_.4s,color_.4s] not-disabled:hover:bg-[rgba(242,211,139,.12)] not-disabled:hover:text-gold-pale focus-visible:outline-[1.5px] focus-visible:outline-offset-1 focus-visible:outline-gold-soft disabled:cursor-default disabled:opacity-30'

export function QuantityStepper({ value, max, labelledBy, onChange }: QuantityStepperProps) {
  const [touched, setTouched] = useState(false)
  const change = (next: number) => {
    setTouched(true)
    onChange(next)
  }
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      className="flex items-center gap-1 rounded-full bg-[rgba(238,242,248,.035)] p-1 shadow-[inset_0_0_0_1px_rgba(238,242,248,.12)]"
    >
      <button
        type="button"
        className={STEP}
        aria-label="One pass fewer"
        disabled={value <= 1}
        onClick={() => change(value - 1)}
      >
        <MinusIcon className="size-3.5" />
      </button>
      <output
        aria-live="polite"
        className="min-w-[2.4ch] text-center text-[18.5px]/[1.1] font-semibold tabular-nums"
      >
        <span key={value} className={cn('inline-block', touched && 'animate-tick')}>
          {value}
        </span>
      </output>
      <button
        type="button"
        className={STEP}
        aria-label="One pass more"
        disabled={value >= max}
        onClick={() => change(value + 1)}
      >
        <PlusIcon className="size-3.5" />
      </button>
    </div>
  )
}
