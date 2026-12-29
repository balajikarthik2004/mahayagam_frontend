import { useLayoutEffect } from 'react'
import { startEngine } from '@/engine'

/** Runs the scroll engine for as long as the page is mounted. Call it once, from the component that renders the page. */
export function useEngine(): void {
  useLayoutEffect(() => {
    let stop: (() => void) | undefined
    try {
      stop = startEngine()
    } catch (error) {
      // the page can still be read and booked without its motion
      console.error('The scroll engine did not start:', error)
    }
    // the browser looked for the link's target before React had rendered it
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    target?.scrollIntoView()
    return stop
  }, [])
}
