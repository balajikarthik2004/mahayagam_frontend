import { asset } from '@/lib/asset'
import { cn } from '@/lib/cn'

/** The leaves of the laurel: centre, radii and turn. */
const LEAVES = [
  [14.5, 40, 3, 1.35, -48],
  [10.2, 34.2, 3, 1.35, -36],
  [7.4, 27.4, 3, 1.35, -22],
  [6.8, 20, 2.9, 1.3, -6],
  [8.2, 12.8, 2.8, 1.25, 12],
  [11.8, 6.8, 2.4, 1.1, 30],
  [18.2, 36, 2.6, 1.2, 18],
  [14.8, 29.6, 2.6, 1.2, 28],
  [13, 22.8, 2.6, 1.2, 36],
  [12.8, 16, 2.5, 1.15, 42],
  [14.2, 10.2, 2.3, 1.05, 48],
]

function Laurel({ className }: { className?: string }) {
  return (
    <svg className={cn('awards-laurel', className)} viewBox="0 0 26 48" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        d="M21 44C9 36 5 20 15 4"
      />
      <g fill="currentColor">
        {LEAVES.map(([cx, cy, rx, ry, turn]) => (
          <ellipse key={cy} {...{ cx, cy, rx, ry }} transform={`rotate(${turn} ${cx} ${cy})`} />
        ))}
      </g>
    </svg>
  )
}

/** The gold line drawn under the heading. */
function GoldArc() {
  return (
    <svg className="awards-arc" viewBox="0 0 470 14" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="aw-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F6C968" stopOpacity="0" />
          <stop offset=".45" stopColor="#FFE6A4" stopOpacity=".85" />
          <stop offset=".65" stopColor="#F6C968" stopOpacity=".6" />
          <stop offset="1" stopColor="#F6C968" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M4 12Q225 -2 466 12" fill="none" stroke="url(#aw-arc)" strokeWidth="1.6" />
    </svg>
  )
}

/** The OMG Spiritual Superstar Awards. The button opens the awards page (`awards/index.html`), where creators are nominated. */
export function AwardsSection() {
  return (
    <section className="awards" id="awards" aria-labelledby="awards-h">
      <div className="awards-stage">
        <img
          className="awards-bg"
          src={asset('img/awards/awards-stage.jpg')}
          width="1408"
          height="768"
          alt="Lord Shiva in meditation on a blue-lit stage beside the glowing OMG Star trophy podium"
          loading="lazy"
          decoding="async"
        />
        <div className="awards-copy">
          <div className="awards-eyebrow">
            <div className="awards-kicker">
              <Laurel />
              <span>The OMG Spiritual Superstar Awards</span>
              <Laurel className="r" />
            </div>
            <div className="awards-div" aria-hidden="true">
              <svg
                viewBox="0 0 32 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              >
                <path d="M16 2c2.8 3.6 3.5 7 0 11-3.5-4-2.8-7.4 0-11z" />
                <path d="M12.5 8.5C9.5 7 7 6.5 4.5 7.5c2 3.8 5.8 6.5 11.5 6.5M19.5 8.5c3-1.5 5.5-2 8-1-2 3.8-5.8 6.5-11.5 6.5" />
              </svg>
            </div>
          </div>
          <h2 className="awards-h" id="awards-h">
            Your devotion <em>deserves a stage.</em>
          </h2>
          <GoldArc />
          <p>
            Get awarded for the spiritual content you create. Songs, stories, photography, temple
            vlogs and more.
          </p>
          <a className="awards-cta" href={asset('awards/')}>
            Nominate now
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4.5 11.5l7-7M6 4.5h5.5V10" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
