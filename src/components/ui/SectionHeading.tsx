import { RevealHeading } from './RevealHeading'

/** The large heading that opens a section of the page. */
export function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <RevealHeading
      id={id}
      className="text-[clamp(37px,4.2vw,70.5px)]/[1.1] font-semibold tracking-[-.01em]"
    >
      {children}
    </RevealHeading>
  )
}
