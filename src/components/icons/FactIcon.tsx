import type { ReactNode, SVGProps } from 'react'

export type FactIconName = 'when' | 'where' | 'food'

const DRAWINGS: Record<FactIconName, ReactNode> = {
  when: (
    <>
      <path d="M18.5 5.2a10.8 10.8 0 1 0 8.3 17.7A9.2 9.2 0 0 1 18.5 5.2z" />
      <path d="M24.4 5.6l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </>
  ),
  where: (
    <>
      <path d="M16 2.8v2.8M14 5.6h4" />
      <path d="M12.4 5.6h7.2l1.2 4H11.2z" />
      <path d="M10.8 9.6h10.4l1.4 4.8H9.4z" />
      <path d="M9 14.4h14l1.6 5.6H7.4z" />
      <path d="M6 20h20v8H6z" />
      <path d="M13.6 28v-3.6a2.4 2.4 0 0 1 4.8 0V28" />
    </>
  ),
  food: (
    <>
      <path d="M3.5 22.5C8.6 12.6 18.6 7.2 28.5 8c-2 9.4-11.6 15.6-25 14.5z" />
      <path d="M3.5 22.5C11.6 17.4 20 12.8 28.5 8" />
      <path d="M11.4 15.2c.9-1.9 2.8-3 4.8-3s3.4.9 4.1 2.3" />
    </>
  ),
}

interface FactIconProps extends SVGProps<SVGSVGElement> {
  name: FactIconName
}

export function FactIcon({ name, ...props }: FactIconProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      {DRAWINGS[name]}
    </svg>
  )
}
