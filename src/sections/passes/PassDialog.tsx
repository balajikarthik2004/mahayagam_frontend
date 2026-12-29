import { useCallback, useEffect, useState } from 'react'
import { PassIcon } from '@/components/icons/PassIcon'
import { Button } from '@/components/ui/Button'
import { PassPicture } from '@/components/ui/PassPicture'
import { TicketDialog } from '@/components/ui/TicketDialog'
import { EVENT } from '@/data/event'
import { ApiError, getBooking, type Booking } from '@/lib/api'

const MESSAGES = {
  pending: 'We have not received the payment for this booking yet.',
  cancelled: 'This booking was cancelled. The pass can no longer be used.',
  unknown: 'We could not find this pass. Check that the whole link was opened.',
}

/** A booked pass, opened from its QR code or the WhatsApp message: `/?pass=<reference>`. */
export function PassDialog({ reference }: { reference: string }) {
  const [open, setOpen] = useState(true)
  const [booking, setBooking] = useState<Booking>()
  const [problem, setProblem] = useState<string>()

  const load = useCallback(() => {
    const show = (latest: Booking) => {
      setBooking(latest)
      setProblem(undefined)
    }
    getBooking(reference).then(show, (reason: unknown) => {
      const notFound = reason instanceof ApiError && [400, 404].includes(reason.status)
      setProblem(notFound ? MESSAGES.unknown : (reason as Error).message)
    })
  }, [reference])
  useEffect(load, [load])

  // without it, a reload would open the pass again
  const close = () => {
    setOpen(false)
    const url = new URL(window.location.href)
    url.searchParams.delete('pass')
    window.history.replaceState(null, '', url)
  }

  const confirmed = booking?.status === 'confirmed'
  const people = booking && `${booking.quantity} ${booking.quantity === 1 ? 'person' : 'people'}`
  const message =
    problem ?? (booking && booking.status !== 'confirmed' ? MESSAGES[booking.status] : undefined)

  return (
    <TicketDialog
      id="pass"
      open={open}
      onClose={close}
      icon={<PassIcon name={booking?.pass ?? 'deepam'} className="book-ico" />}
      title={booking ? `${booking.passName} pass` : 'Your pass'}
      subtitle={people ? `${people}, ${EVENT.date}` : EVENT.date}
    >
      <div className="book-done" aria-live="polite">
        {confirmed && <PassPicture reference={reference} />}
        {!confirmed && (
          <p className="mx-auto max-w-[34ch] leading-[1.6] text-silver">
            {message ?? 'Opening your pass.'}
          </p>
        )}
        {message && booking?.status !== 'cancelled' && message !== MESSAGES.unknown && (
          <Button variant="ghost" size="block" className="mt-7" onClick={load}>
            Check again
          </Button>
        )}
      </div>
    </TicketDialog>
  )
}
