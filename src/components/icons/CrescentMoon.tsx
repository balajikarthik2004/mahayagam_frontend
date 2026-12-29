/** Shiva's crescent, holding the large number of the timer. A light runs along it each time `run` changes. */
export function CrescentMoon({ run }: { run: number }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="m-gold" x1=".05" y1="0" x2=".9" y2="1">
          <stop offset="0" stopColor="#FFFDF2" />
          <stop offset=".38" stopColor="#FBE6B4" />
          <stop offset=".68" stopColor="#E9B765" />
          <stop offset="1" stopColor="#A9692A" />
        </linearGradient>
        <radialGradient id="m-dark" cx=".5" cy=".62" r=".55">
          <stop offset="0" stopColor="#21398C" stopOpacity=".5" />
          <stop offset=".7" stopColor="#0F1D55" stopOpacity=".42" />
          <stop offset="1" stopColor="#0A1336" stopOpacity=".3" />
        </radialGradient>
        <linearGradient id="m-ash" gradientUnits="userSpaceOnUse" x1="-26" x2="26" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".22" stopColor="#F4F1EA" />
          <stop offset=".78" stopColor="#F4F1EA" />
          <stop offset="1" stopColor="#fff" stopOpacity=".1" />
        </linearGradient>
        <radialGradient id="m-red" cx=".4" cy=".3" r=".8">
          <stop offset="0" stopColor="#FF7A62" />
          <stop offset=".5" stopColor="#E2231A" />
          <stop offset="1" stopColor="#8E0A12" />
        </radialGradient>
        <filter id="m-tex" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="8" />
          <feColorMatrix values="0 0 0 0 .42  0 0 0 0 .22  0 0 0 0 .05  2.6 0 0 0 -1.1" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <path id="m-moon" d="M-59.3 -75.5A96 96 0 1 0 59.3 -75.5A84 84 0 1 1 -59.3 -75.5Z" />
      </defs>
      <circle r="95.5" fill="url(#m-dark)" />
      <g className="moon">
        <use href="#m-moon" fill="url(#m-gold)" />
      </g>
      <g filter="url(#m-tex)" opacity=".5">
        <use href="#m-moon" />
      </g>
      <path
        d="M-59.3 -75.5A84 84 0 1 0 59.3 -75.5"
        fill="none"
        stroke="#FFFBEA"
        strokeWidth=".9"
        opacity=".85"
      />
      <g fill="none" stroke="url(#m-ash)" strokeWidth="2.7" strokeLinecap="round">
        <path d="M-24 -89Q0 -92.5 24 -89" />
        <path d="M-25 -82Q0 -85.5 25 -82" />
        <path d="M-24 -75Q0 -78.5 24 -75" />
      </g>
      <ellipse cy="-83.5" rx="3.5" ry="5.6" fill="url(#m-red)" />
      <path key={run} className="run" pathLength="1" d="M-59.3 -75.5A84 84 0 1 0 59.3 -75.5" />
    </svg>
  )
}
