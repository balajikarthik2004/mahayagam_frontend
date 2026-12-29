import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export const BrandMark = (props: IconProps) => (
  <svg viewBox="0 0 26 17" aria-hidden="true" {...props}>
    <path
      d="M2 2.5h22M2 8.5h22M2 14.5h22"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="13" cy="8.5" r="2.8" fill="#E2231A" />
  </svg>
)

export const DateIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" strokeWidth="1.7" {...line} {...props}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 2.8v4M16 2.8v4" />
    <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" strokeWidth="2.2" />
  </svg>
)

export const PlaceIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" strokeWidth="1.7" {...line} {...props}>
    <path d="M12 21.5c4.6-4.7 7-8.3 7-11.5a7 7 0 1 0-14 0c0 3.2 2.4 6.8 7 11.5z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
)

export const DayIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" strokeWidth="1.7" {...line} strokeLinejoin="miter" {...props}>
    <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    <path strokeWidth="2.2" d="M8 13.3h.01M12 13.3h.01M16 13.3h.01M8 17h.01M12 17h.01M16 17h.01" />
  </svg>
)

export const AddToCalendarIcon = (props: IconProps) => (
  <svg viewBox="0 0 20 20" strokeWidth="1.4" {...line} {...props}>
    <rect x="3" y="4.5" width="14" height="12" rx="2.5" />
    <path d="M3 8.5h14M7 3v3M13 3v3M10 10.6v4M8 12.6h4" />
  </svg>
)

export const ChatIcon = (props: IconProps) => (
  <svg viewBox="0 0 20 20" strokeWidth="1.4" {...line} strokeLinecap="butt" {...props}>
    <path d="M10 3.2c4 0 7 2.7 7 6.1s-3 6.1-7 6.1c-.9 0-1.8-.1-2.6-.4L4 16.6l.9-3.1C3.7 12.4 3 11 3 9.3c0-3.4 3-6.1 7-6.1z" />
  </svg>
)

export const LotusIcon = (props: IconProps) => (
  <svg viewBox="0 0 48 36" strokeWidth="2" {...line} strokeLinecap="butt" {...props}>
    <path d="M24 3c6 6 8 12 8 17 0 6-3 10-8 13-5-3-8-7-8-13 0-5 2-11 8-17z" />
    <path d="M16.5 15c-2-2-4-3.5-7-4.5 0 11 4 19 14.5 22.5C34.5 29.5 38.5 21.5 38.5 10.5c-3 1-5 2.5-7 4.5" />
    <path d="M9.8 18C7 17.2 4.5 17.2 2 17.8 5 26.5 12 32.5 24 33c12-.5 19-6.5 22-15.2-2.5-.6-5-.6-7.8.2" />
  </svg>
)

export const PlayIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M8.5 5.5v13l10.5-6.5z" />
  </svg>
)

export const ArrowRightIcon = (props: IconProps) => (
  <svg viewBox="0 0 20 20" strokeWidth="1.6" {...line} {...props}>
    <path d="M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5" />
  </svg>
)

export const ArrowDownIcon = (props: IconProps) => (
  <svg viewBox="0 0 24 24" strokeWidth="2" {...line} {...props}>
    <path d="M5 9l7 7 7-7" />
  </svg>
)

export const CloseIcon = (props: IconProps) => (
  <svg viewBox="0 0 16 16" strokeWidth="1.4" {...line} {...props}>
    <path d="M3 3l10 10M13 3L3 13" />
  </svg>
)

export const MinusIcon = (props: IconProps) => (
  <svg viewBox="0 0 16 16" strokeWidth="1.5" {...line} {...props}>
    <path d="M3.5 8h9" />
  </svg>
)

export const PlusIcon = (props: IconProps) => (
  <svg viewBox="0 0 16 16" strokeWidth="1.5" {...line} {...props}>
    <path d="M3.5 8h9M8 3.5v9" />
  </svg>
)

/** Drawn in line by the CSS when a booking goes through. */
export const SealIcon = () => (
  <svg className="seal" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" />
    <circle cx="32" cy="32" r="24" />
    <path d="M21.5 32.5l7 7 14-15" />
  </svg>
)
