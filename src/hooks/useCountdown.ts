import { useEffect, useState } from 'react'

export interface Countdown {
  days: number
  hours: number
  minutes: number
  seconds: number
  finished: boolean
}

function timeLeft(target: number): Countdown {
  const total = Math.max(0, Math.floor((target - Date.now()) / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
    finished: total === 0,
  }
}

/** The time left until `target`, renewed on every full second of the visitor's clock. */
export function useCountdown(target: number): Countdown {
  const [left, setLeft] = useState(() => timeLeft(target))

  useEffect(() => {
    let timer = 0
    const tick = () => {
      const next = timeLeft(target)
      setLeft(next)
      if (!next.finished) timer = window.setTimeout(tick, 1005 - (Date.now() % 1000))
    }
    tick()
    return () => clearTimeout(timer)
  }, [target])

  return left
}
