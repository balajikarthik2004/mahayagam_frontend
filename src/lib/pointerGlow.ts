import type { PointerEvent } from 'react'

/** Tells the CSS where the pointer is on an element (`--mx`, `--my`), so a soft light can follow it. */
export function followPointer({
  currentTarget,
  clientX,
  clientY,
}: PointerEvent<HTMLElement>): void {
  const box = currentTarget.getBoundingClientRect()
  currentTarget.style.setProperty('--mx', `${(clientX - box.left).toFixed(0)}px`)
  currentTarget.style.setProperty('--my', `${(clientY - box.top).toFixed(0)}px`)
}
