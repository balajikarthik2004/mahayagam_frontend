import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon, SealIcon } from '@/components/icons/UiIcons'
import { cssVars } from '@/lib/cssVars'
import { prefersReducedMotion } from '@/lib/motion'
import { Button } from './Button'

const CLOSING_TIME = 320

interface TicketDialogProps {
  id: string
  open: boolean
  onClose: () => void
  className?: string
  icon: ReactNode
  title: string
  subtitle: string
  /** The form below the perforation. */
  children: ReactNode
  /** Once it is sent: the thanks that take the form's place. */
  thanks?: { title: string; text: string; more?: ReactNode }
  /** Off the screen for now, keeping what was typed, while Razorpay's window is on it. */
  aside?: boolean
}

/** A dialog cut like a ticket: a stub that says what it is for, a perforation, and a form below it. */
export function TicketDialog(props: TicketDialogProps) {
  const { id, open, onClose, className, icon, title, subtitle, children, thanks } = props
  const { aside = false } = props
  const dialog = useRef<HTMLDialogElement>(null)
  const stub = useRef<HTMLDivElement>(null)
  const thanksHeading = useRef<HTMLHeadingElement>(null)
  const [closing, setClosing] = useState(false)
  const [cut, setCut] = useState(180)

  useEffect(() => {
    const el = dialog.current
    if (open && !aside && !el?.open) el?.showModal()
    // a modal dialog covers everything else on the page, Razorpay's window included
    if (aside && el?.open) el.close()
  }, [open, aside])

  // the perforation's notches sit where the stub ends
  useLayoutEffect(() => {
    const el = stub.current
    if (!el) return
    const measure = () => {
      if (el.offsetHeight) setCut(el.offsetHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [open])

  const sent = thanks !== undefined
  useEffect(() => {
    if (sent) thanksHeading.current?.focus()
  }, [sent])

  // it closes the way it opened, softly
  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => {
      setClosing(false)
      dialog.current?.close()
    }, CLOSING_TIME)
    return () => clearTimeout(timer)
  }, [closing])

  const close = () => {
    if (prefersReducedMotion) dialog.current?.close()
    else setClosing(true)
  }
  const cancel = (event: SyntheticEvent) => {
    event.preventDefault()
    close()
  }
  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialog.current) close()
  }

  // it lives in the body, so no section's rules can move it
  return createPortal(
    <dialog
      ref={dialog}
      id={id}
      aria-labelledby={`${id}-title`}
      className={`book ${closing ? 'closing' : ''} ${className ?? ''}`}
      onCancel={cancel}
      onClick={closeOnBackdrop}
      onClose={() => dialog.current?.open || aside || onClose()}
    >
      <div className="book-card" style={cssVars({ '--cut': `${cut}px` })}>
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute top-[18px] right-[18px] z-2 grid size-[38px] place-items-center rounded-full text-silver shadow-[inset_0_0_0_1px_rgba(238,242,248,.14)] [transition:color_.4s,box-shadow_.4s] hover:text-gold-pale hover:shadow-[inset_0_0_0_1px_rgba(242,211,139,.7)] focus-visible:text-gold-pale focus-visible:shadow-[inset_0_0_0_1px_rgba(242,211,139,.7)] focus-visible:outline-none"
        >
          <CloseIcon className="size-3.5" />
        </button>
        <div ref={stub} className="book-stub">
          {icon}
          <h3
            id={`${id}-title`}
            className="pr-11 text-[clamp(27px,3.36vw,33.5px)]/[1.1] font-semibold"
          >
            {title}
          </h3>
          <p className="book-each mt-2.5 text-[14.5px] text-silver">{subtitle}</p>
        </div>
        {thanks ? (
          <div className="book-done">
            <SealIcon />
            <h3
              ref={thanksHeading}
              tabIndex={-1}
              className="text-[30px]/[1.1] font-semibold focus:outline-none"
            >
              {thanks.title}
            </h3>
            <p className="mx-auto mt-3 max-w-[30ch] leading-[1.6] text-silver">{thanks.text}</p>
            {thanks.more}
            <Button
              variant="ghost"
              size="block"
              className={thanks.more ? 'mt-3' : 'mt-7'}
              onClick={close}
            >
              Done
            </Button>
          </div>
        ) : (
          children
        )}
      </div>
    </dialog>,
    document.body,
  )
}
