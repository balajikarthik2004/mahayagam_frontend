import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  /** Says what to fix. Shown under the field while `invalid`. */
  error: string
  invalid: boolean
}

/** A text field on a single line; a gold stroke runs along it when it has the focus. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { id, label, error, invalid, ...props },
  ref,
) {
  return (
    <div className="mt-[22px]">
      <label htmlFor={id} className="mb-0.5 block text-[12.5px] tracking-[.02em] text-silver">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        aria-describedby={`${id}-error`}
        aria-invalid={invalid || undefined}
        className={cn(
          'h-[46px] w-full rounded-none border-0 border-b border-[rgba(238,242,248,.2)] bg-[linear-gradient(var(--color-gold-soft),var(--color-gold-soft))] bg-[length:0_1.5px] bg-[position:0_100%] bg-no-repeat px-px text-[18px]/[1] text-ash [transition:background-size_.7s_var(--ease-soft),border-color_.5s] placeholder:text-[rgba(169,182,203,.38)] focus:bg-[length:100%_1.5px] focus:outline-none',
          invalid && 'border-[rgba(255,120,106,.75)]',
        )}
        {...props}
      />
      <p
        id={`${id}-error`}
        hidden={!invalid}
        className="mt-2 text-[12.5px] leading-[1.4] text-[#ff8f82]"
      >
        {error}
      </p>
    </div>
  )
})
