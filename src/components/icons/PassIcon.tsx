import type { ReactNode, SVGProps } from 'react'

export type PassIconName = 'deepam' | 'rudra' | 'maha'

const DRAWINGS: Record<PassIconName, ReactNode> = {
  deepam: (
    <>
      <path d="M24 6c4.6 6 6.2 10.4 6.2 13.6a6.2 6.2 0 0 1-12.4 0C17.8 16.4 19.4 12 24 6z" />
      <path d="M24 15.4c1.7 2.3 2.4 4 2.4 5.3a2.4 2.4 0 0 1-4.8 0c0-1.3.7-3 2.4-5.3z" />
      <path d="M5 29.5h31.5c2.4 0 4.7-1 6.5-2.6-1.2 7.4-9 12.6-19 12.6S6.6 35.6 5 29.5z" />
      <path d="M18 44h12" />
    </>
  ),
  rudra: (
    <>
      <path d="M24 3.5l3.2 8-3.2 4.2-3.2-4.2z" />
      <path d="M10.5 8.5c0 8 5.6 13.5 13.5 13.5s13.5-5.5 13.5-13.5" />
      <path d="M10.5 8.5l-1.6 3.4M37.5 8.5l1.6 3.4" />
      <path d="M24 15.7V45" />
      <path d="M20.4 27.5h7.2M20.4 31h7.2" />
    </>
  ),
  maha: (
    <>
      <path d="M22.4 9A15 15 0 1 0 36.3 28.5 12 12 0 1 1 22.4 9z" />
      <circle cx="37.5" cy="10.5" r="1.3" />
      <path d="M37.5 4.5v2.4M37.5 14.1v2.4M31.5 10.5h2.4M41.1 10.5h2.4" />
    </>
  ),
}

interface PassIconProps extends SVGProps<SVGSVGElement> {
  name: PassIconName
}

/** The emblem of a pass: a lamp, a trishul, or the crescent moon. */
export function PassIcon({ name, ...props }: PassIconProps) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" {...props}>
      {DRAWINGS[name]}
    </svg>
  )
}
