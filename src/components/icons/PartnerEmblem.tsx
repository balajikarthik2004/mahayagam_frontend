import type { ReactNode, SVGProps } from 'react'
import { cssVars } from '@/lib/cssVars'

export type PartnerEmblemName = 'trishul' | 'damaru' | 'vessel' | 'mandapa' | 'mala'

/** Where the mala's beads sit on their thread. */
const BEADS = [
  [38.3, 68.1],
  [30.7, 63.4],
  [25.2, 56.4],
  [22.3, 48],
  [22.5, 39],
  [25.7, 30.7],
  [31.5, 23.9],
  [39.2, 19.5],
  [48, 18],
  [56.8, 19.5],
  [64.5, 23.9],
  [70.3, 30.7],
  [73.5, 39],
  [73.7, 48],
  [70.8, 56.4],
  [65.3, 63.4],
  [57.7, 68.1],
]

const DRAWINGS: Record<PartnerEmblemName, ReactNode> = {
  trishul: (
    <>
      <path
        pathLength="1"
        d="M48 9c4.6 7.4 6.4 14.6 4.6 22.6L50 40h-4l-2.6-8.4C41.6 23.6 43.4 16.4 48 9z"
      />
      <path pathLength="1" d="M23 14c-2.4 15.6 4.4 27.6 25 31.4C68.6 41.6 75.4 29.6 73 14" />
      <path pathLength="1" d="M23 14l-3.4 6.2M73 14l3.4 6.2" />
      <path pathLength="1" d="M40 49h16M42.5 53h11" />
      <path pathLength="1" d="M48 45.4V89" />
      <g className="dm">
        <path pathLength="1" d="M40.5 60h15l-5.6 6.2 5.6 6.2h-15l5.6-6.2z" />
        <path
          pathLength="1"
          d="M55.5 66.2c4.4.8 7.2 3.6 8.4 7.6M40.5 66.2c-4.4.8-7.2 3.6-8.4 7.6"
        />
        <circle pathLength="1" cx="64.2" cy="75.4" r="1.8" />
        <circle pathLength="1" cx="31.8" cy="75.4" r="1.8" />
      </g>
    </>
  ),
  damaru: (
    <>
      <g className="drum">
        <path pathLength="1" d="M28 20h40L54 48l14 28H28l14-28z" />
        <ellipse pathLength="1" cx="48" cy="20" rx="20" ry="4.6" />
        <ellipse pathLength="1" cx="48" cy="76" rx="20" ry="4.6" />
        <path pathLength="1" d="M33 24.4l9.4 19M63 24.4l-9.4 19M33 71.6l9.4-19M63 71.6l-9.4-19" />
        <path pathLength="1" d="M42 48h12" />
        <g className="bl">
          <path pathLength="1" d="M42 48c-8 2-14 7-17 14" />
          <circle pathLength="1" cx="24" cy="64.6" r="3" />
        </g>
        <g className="br">
          <path pathLength="1" d="M54 48c8 2 14 7 17 14" />
          <circle pathLength="1" cx="72" cy="64.6" r="3" />
        </g>
      </g>
    </>
  ),
  vessel: (
    <>
      <g className="steam">
        <path pathLength="1" style={cssVars({ '--d': '0s' })} d="M39 33c-3-3.4 3-6.6 0-10.4" />
        <path pathLength="1" style={cssVars({ '--d': '1.2s' })} d="M48 30c-3-3.4 3-6.6 0-10.4" />
        <path pathLength="1" style={cssVars({ '--d': '2.4s' })} d="M57 33c-3-3.4 3-6.6 0-10.4" />
      </g>
      <path pathLength="1" d="M28 46c4.2-7.4 11.6-11 20-11s15.8 3.6 20 11" />
      <path pathLength="1" d="M21 46h54" />
      <path pathLength="1" d="M24 46c0 17.4 10.6 28.6 24 28.6S72 63.4 72 46" />
      <path pathLength="1" d="M30 55c11 4.8 25 4.8 36 0" />
      <path pathLength="1" d="M41 74.6l-2.4 4.6h18.8l-2.4-4.6" />
    </>
  ),
  mandapa: (
    <>
      <path pathLength="1" d="M48 9.5v6.5M44.6 16h6.8" />
      <path pathLength="1" d="M17 41c11-4.4 21.6-12.4 31-23 9.4 10.6 20 18.6 31 23" />
      <path pathLength="1" d="M15 41h66M20 46h56" />
      <path pathLength="1" d="M26 46v28M38 46v28M58 46v28M70 46v28" />
      <path pathLength="1" d="M17 74h62M13 80h70" />
      <path pathLength="1" d="M43.5 70.5h9" />
      <path
        className="flame"
        pathLength="1"
        d="M48 67.6c-1.8 0-3-1.5-3-3.1 0-2 3-5.1 3-5.1s3 3.1 3 5.1c0 1.6-1.2 3.1-3 3.1z"
      />
    </>
  ),
  mala: (
    <>
      <circle className="thread" pathLength="1" cx="48" cy="44" r="26" />
      {BEADS.map(([cx, cy], i) => (
        <circle
          key={i}
          className="bd"
          style={cssVars({ '--i': i })}
          cx={cx}
          cy={cy}
          r="3.3"
          pathLength="1"
        />
      ))}
      <circle pathLength="1" cx="48" cy="74.4" r="4.4" />
      <path pathLength="1" d="M48 78.8v10M45.2 79.6l-2 9M50.8 79.6l2 9" />
    </>
  ),
}

interface PartnerEmblemProps extends SVGProps<SVGSVGElement> {
  name: PartnerEmblemName
}

/** An emblem of Shiva's, drawn in line. `pathLength` is 1 throughout, so the CSS can draw every stroke alike. */
export function PartnerEmblem({ name, ...props }: PartnerEmblemProps) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" {...props}>
      {DRAWINGS[name]}
    </svg>
  )
}
