/** Why the form could not be sent, and what to do. Read out as soon as it appears. */
export function FormError({ children }: { children?: string }) {
  return (
    <p
      role="alert"
      className="mt-3.5 text-center text-[13.5px] leading-[1.5] text-[#ff8f82] empty:hidden"
    >
      {children}
    </p>
  )
}
