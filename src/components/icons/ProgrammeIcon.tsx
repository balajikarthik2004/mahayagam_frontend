import type { ReactNode, SVGProps } from 'react'

export type ProgrammeIconName =
  | 'bell'
  | 'book'
  | 'meal'
  | 'microphone'
  | 'debate'
  | 'lotus'
  | 'question'
  | 'music'
  | 'trophy'
  | 'lamp'

const DRAWINGS: Record<ProgrammeIconName, ReactNode> = {
  bell: (
    <>
      <path d="M12 3v2M7 16V11a5 5 0 0 1 10 0v5l1.5 2h-13zM10.5 20.500h3" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.500C10 5 6.5 4.5 3 5.500v13c3.5-1 7-.5 9 1 2-1.5 5.5-2 9-1v-13c-3.5-1-7-.5-9 1zM12 6.500v13" />
    </>
  ),
  meal: (
    <>
      <path d="M3 12h18a9 8 0 0 1-6 7.500V21H9v-1.500A9 8 0 0 1 3 12zM8.5 9c-1.2-1.5 1.2-2.5 0-4.500M12 9c-1.2-1.5 1.2-2.5 0-4.500M15.5 9c-1.2-1.5 1.2-2.5 0-4.5" />
    </>
  ),
  microphone: (
    <>
      <path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.500V21M8.5 21h7" />
    </>
  ),
  debate: (
    <>
      <path d="M3 4.500h11v7.500H8l-3 3v-3H3zM17 9h4v7.500h-2v3l-3-3h-6V15" />
    </>
  ),
  lotus: (
    <>
      <path d="M12 5c2.5 2.5 3.5 5 3.5 7.500S14 17 12 18.500C10 17 8.5 15 8.5 12.500S9.5 7.5 12 5zM8.5 11C6.5 9.5 4.5 9 2.5 9.500c.5 5 4 9 9.5 9M15.5 11c2-1.5 4-2 6-1.5-.5 5-4 9-9.5 9" />
    </>
  ),
  question: (
    <>
      <path d="M12 21a9 9 0 1 0-8-5l-1 5zM9.5 9.500a2.5 2.5 0 1 1 3.7 2.200c-.8.5-1.2 1-1.2 1.800M12 16.500v.1" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V6l11-2v12M9 9.500l11-2" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a2 2 0 0 0 2 3.5M16 6h3a2 2 0 0 1-2 3.5M12 13v4M9 20h6M10.5 17h3" />
    </>
  ),
  lamp: (
    <>
      <path d="M12 3c2 2.5 3 4 3 5.500a3 3 0 0 1-6 0C9 7 10 5.5 12 3zM3 14h18c-.8 3.5-4.5 5.5-9 5.500S3.8 17.5 3 14zM8.5 21.500h7" />
    </>
  ),
}

interface ProgrammeIconProps extends SVGProps<SVGSVGElement> {
  name: ProgrammeIconName
}

/** The mark of an event of the night. The engine copies it onto the moon when the moon gets there. */
export function ProgrammeIcon({ name, ...props }: ProgrammeIconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      {DRAWINGS[name]}
    </svg>
  )
}
