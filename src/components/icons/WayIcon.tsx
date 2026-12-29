import type { ReactNode, SVGProps } from 'react'

export type WayIconName = 'debate' | 'music' | 'teacher' | 'scripture' | 'lamp'

const DRAWINGS: Record<WayIconName, ReactNode> = {
  debate: (
    <>
      <path
        fill="currentColor"
        d="M8 5h28a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H20l-9 8v-8H8a5 5 0 0 1-5-5V10a5 5 0 0 1 5-5z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        d="M46 14h10a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5h-3v7l-8-7H31a5 5 0 0 1-4-2"
      />
      <path stroke="#12152A" strokeWidth="2.6" strokeLinecap="round" d="M11 13h22M11 20h14" />
    </>
  ),
  music: (
    <>
      <path
        fill="currentColor"
        d="M24 9l26-6v29.500a7 5.5 0 1 1-4-5V13.500L28 17.600v20.900a7 5.5 0 1 1-4-5z"
      />
      <path
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
        d="M8 14l4 3M5 24h5M58 12l-3 2M57 22h4"
      />
    </>
  ),
  teacher: (
    <>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        d="M19.5 17a13 13 0 1 1 25 0M12 10l-4-2M52 10l4-2M10 19H5M54 19h5"
      />
      <circle cx="32" cy="13" r="6.5" fill="currentColor" />
      <path
        fill="currentColor"
        d="M32 21c7 0 10.5 4 11.5 10l1 5c5 .5 9.5 2.5 9.5 5.5 0 3-5 4-10 4H20c-5 0-10-1-10-4s4.5-5 9.5-5.500l1-5C21.5 25 25 21 32 21z"
      />
      <path
        fill="none"
        stroke="#12152A"
        strokeWidth="2"
        strokeLinecap="round"
        d="M21 40c4-2.5 18-2.5 22 0M32 25v7"
      />
    </>
  ),
  scripture: (
    <>
      <path
        fill="currentColor"
        d="M31 26.500C27 22.5 20 21.5 11.5 22L5 41c10-1 20-.5 26 3zM33 26.500c4-4 11-5 19.5-4.500L59 41c-10-1-20-.5-26 3z"
      />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        d="M32 4v12M22 6.500l4 10M42 6.500l-4 10M12.5 11.500l7 6.500M51.5 11.500l-7 6.5"
      />
    </>
  ),
  lamp: (
    <>
      <path
        fill="currentColor"
        d="M32 3c5 7 8 11 8 16a8 8 0 0 1-16 0c0-5 3-9 8-16zM7 28h50c-1.5 9-9 13.5-17 14.500V45H24v-2.500C16 41.5 8.5 37 7 28z"
      />
      <path fill="#12152A" d="M32 13c2.2 3 3.4 5 3.4 7a3.4 3.4 0 0 1-6.8 0c0-2 1.2-4 3.4-7z" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        d="M17 8l3 3M47 8l-3 3M12 18h5M47 18h5"
      />
    </>
  ),
}

interface WayIconProps extends SVGProps<SVGSVGElement> {
  name: WayIconName
}

/** One of the five things to do there. */
export function WayIcon({ name, ...props }: WayIconProps) {
  return (
    <svg viewBox="0 0 64 48" aria-hidden="true" {...props}>
      {DRAWINGS[name]}
    </svg>
  )
}
