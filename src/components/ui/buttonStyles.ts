import { cn } from '@/lib/cn'

const BASE =
  'inline-flex min-h-[52px] items-center justify-center rounded-full px-[30px] text-[16px]/[1] font-medium tracking-[.01em] whitespace-nowrap no-underline [transition:background_.5s_var(--ease-soft),box-shadow_.6s_var(--ease-soft),color_.4s_var(--ease-soft),transform_.5s_var(--ease-soft)] active:[transform:scale(.97)] active:[transition-duration:.15s]'

const VARIANTS = {
  /** The one call to action: booking. */
  red: 'bg-kumkum text-white hover:bg-kumkum-bright hover:shadow-[0_0_0_6px_rgba(226,35,26,.14),0_14px_40px_-10px_rgba(226,35,26,.6)]',
  /** The same, lit from above, where the booking itself happens. */
  lux: 'bg-linear-[180deg,#ee3c31,#d11c13] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_18px_40px_-18px_rgba(226,35,26,.85)] hover:bg-linear-[180deg,#f4483c,#dd251b] hover:shadow-[inset_0_1px_0_rgba(255,255,255,.28),0_0_0_6px_rgba(226,35,26,.13),0_18px_44px_-14px_rgba(226,35,26,.8)]',
  gold: 'bg-linear-[180deg,#F8E7BE,#E1BB72] text-[#1d1606] shadow-[inset_0_1px_0_rgba(255,255,255,.55),0_18px_40px_-18px_rgba(242,196,110,.75)] hover:bg-linear-[180deg,#FDF0D2,#EAC985] hover:shadow-[inset_0_1px_0_rgba(255,255,255,.65),0_0_0_6px_rgba(242,211,139,.12),0_18px_44px_-14px_rgba(242,196,110,.7)]',
  ghost:
    'text-ash shadow-[inset_0_0_0_1px_rgba(238,242,248,.42)] hover:bg-[rgba(238,242,248,.06)] hover:shadow-[inset_0_0_0_1px_var(--color-ash)]',
  /** A quieter ghost that turns gold under the pointer, on the pass cards. */
  glass:
    'text-ash shadow-[inset_0_0_0_1px_rgba(238,242,248,.26)] hover:bg-[rgba(242,211,139,.06)] hover:text-gold-pale hover:shadow-[inset_0_0_0_1px_rgba(242,211,139,.75),0_0_34px_-10px_rgba(242,211,139,.4)]',
} as const

const SIZES = {
  md: '',
  sm: 'min-h-[42px] px-[22px] text-[14px]/[1]',
  /** The full width of a card or a ticket. */
  block: 'min-h-14 w-full text-[15.5px]/[1] tracking-[.02em]',
} as const

export interface ButtonLook {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
}

export const buttonClass = (
  { variant = 'red', size = 'md' }: ButtonLook,
  className?: string,
): string => cn(BASE, VARIANTS[variant], SIZES[size], className)
