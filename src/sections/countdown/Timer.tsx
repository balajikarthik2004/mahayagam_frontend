import { useEffect, useState } from 'react'
import { CrescentMoon } from '@/components/icons/CrescentMoon'
import { RollingNumber } from '@/components/ui/RollingNumber'
import { EVENT } from '@/data/event'
import { useCountdown } from '@/hooks/useCountdown'
import { calendarLink } from '@/lib/calendar'
import { prefersReducedMotion } from '@/lib/motion'

const UNITS = ['days', 'hours', 'minutes', 'seconds'] as const
type Unit = (typeof UNITS)[number]

const SWAP_TIME = prefersReducedMotion ? 0 : 220

/**
 * Shiva's crescent moon holding one large number, the other three in a plain row below.
 * Tap the moon, or any of the three, and that number takes the centre.
 */
export function Timer() {
  const left = useCountdown(EVENT.startsAt)
  const [selected, setSelected] = useState<Unit>('days')
  const [centre, setCentre] = useState<Unit>('days') // follows `selected` once the old number has faded
  const [runs, setRuns] = useState(0) // how often the light has run along the moon
  const swapping = centre !== selected

  useEffect(() => {
    if (!swapping) return
    const timer = window.setTimeout(() => setCentre(selected), SWAP_TIME)
    return () => clearTimeout(timer)
  }, [swapping, selected])

  const pick = (unit: Unit) => {
    if (unit === selected) return
    setSelected(unit)
    setRuns((n) => n + 1)
  }
  const pickNext = () => pick(UNITS[(UNITS.indexOf(selected) + 1) % UNITS.length])

  const label = (unit: Unit) => (left[unit] === 1 ? unit.slice(0, -1) : unit)
  const text = (unit: Unit) =>
    unit === 'days' ? String(left.days) : String(left[unit]).padStart(2, '0')

  return (
    <div className="timer" id="timer" role="timer" aria-live="off">
      <div className="mala" id="mala" onClick={pickNext}>
        <h2>{left.finished ? 'The night has begun' : 'The night begins in'}</h2>
        <div className={`arch ${runs > 0 ? 'go' : ''}`}>
          <CrescentMoon run={runs} />
          <div className={`big ${swapping ? 'swap' : ''}`}>
            <RollingNumber key={centre} value={text(centre)} />
            <span className="lab">{label(centre)}</span>
          </div>
        </div>
      </div>
      <div className="rest" id="rest">
        {UNITS.filter((unit) => unit !== selected).map((unit, place) => (
          <button
            key={place}
            type="button"
            aria-label={`${text(unit)} ${label(unit)}. Show in the centre`}
            onClick={() => pick(unit)}
          >
            <span className="tx">
              <RollingNumber key={unit} value={text(unit)} />
              <span className="lab">{label(unit)}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="when">
        {EVENT.date}, 6 PM <a {...calendarLink}>Add to calendar</a>
      </p>
    </div>
  )
}
