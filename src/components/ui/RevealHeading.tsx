import { Fragment } from 'react'
import { cn } from '@/lib/cn'
import { prefersReducedMotion } from '@/lib/motion'

interface RevealHeadingProps {
  id: string
  children: string
  className?: string
}

/**
 * A heading whose words rise one after the other through masks, once its `data-reveal` parent gets the class `in`.
 * Screen readers are given the whole line.
 */
export function RevealHeading({ id, children, className }: RevealHeadingProps) {
  if (prefersReducedMotion) {
    return (
      <h2 id={id} className={className}>
        {children}
      </h2>
    )
  }
  const words = children.split(' ')
  return (
    <h2 id={id} className={cn('cut', className)} aria-label={children}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="w" aria-hidden="true">
            <span style={{ transitionDelay: `${(i * 0.06).toFixed(2)}s` }}>{word}</span>
          </span>
        </Fragment>
      ))}
    </h2>
  )
}
