import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

/** A number that changes in place: the old one rises away, the new one settles in. */
export function RollingNumber({ value }: { value: string }) {
  const [shown, setShown] = useState<{ value: string; leaving: string | null }>({
    value,
    leaving: null,
  })

  if (shown.value !== value) {
    const roll = !prefersReducedMotion && !document.hidden
    setShown({ value, leaving: roll ? shown.value : null })
  }

  useEffect(() => {
    if (shown.leaving === null) return
    const timer = window.setTimeout(() => setShown((s) => ({ ...s, leaving: null })), 450)
    return () => clearTimeout(timer)
  }, [shown.leaving, shown.value])

  return (
    <b className="num">
      {shown.leaving !== null && (
        <i key={shown.leaving} className="out">
          {shown.leaving}
        </i>
      )}
      <i key={shown.value} className={shown.leaving !== null ? 'in' : undefined}>
        {shown.value}
      </i>
    </b>
  )
}
