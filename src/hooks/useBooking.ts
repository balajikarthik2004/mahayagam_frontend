import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ApiError,
  createBooking,
  getBooking,
  verifyPayment,
  type Booking,
  type BookingRequest,
} from '@/lib/api'
import { pay } from '@/lib/razorpay'
import { uuid } from '@/lib/uuid'

const POLL_EVERY = 4000
/** After this long the visitor is told that WhatsApp will have the answer. */
const POLL_FOR = 90_000

/**
 * - `form`: filling in, or trying again after `error`
 * - `sending`: making the booking
 * - `paying`: Razorpay Checkout is on the screen
 * - `checking`: Razorpay took a payment that our service has not confirmed yet
 * - `late`: still not confirmed; the visitor need not wait
 * - `confirmed`
 */
export type BookingStep = 'form' | 'sending' | 'paying' | 'checking' | 'late' | 'confirmed'

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.'

/** Books a pass and takes its payment, one step at a time. */
export function useBooking() {
  const [step, setStep] = useState<BookingStep>('form')
  const [error, setError] = useState<string>()
  const [booking, setBooking] = useState<Booking>()
  const attempt = useRef({ details: '', key: '' })
  /** Goes up when the visitor starts afresh, so an answer that comes late is ignored. */
  const run = useRef(0)

  const show = useCallback((latest: Booking): boolean => {
    setBooking(latest)
    if (latest.status === 'confirmed') setStep('confirmed')
    else if (latest.status === 'cancelled') {
      setStep('form')
      setError('This booking was cancelled. Contact us if you have paid for it.')
      attempt.current = { details: '', key: '' }
    } else return false
    return true
  }, [])

  const submit = async (details: Omit<BookingRequest, 'requestKey'>) => {
    const current = ++run.current
    const stale = () => current !== run.current
    setStep('sending')
    setError(undefined)

    // the same details keep the same key, so trying again never books twice
    const written = JSON.stringify(details)
    if (attempt.current.details !== written) {
      attempt.current = { details: written, key: uuid() }
    }

    let paid = false
    let watch = 0
    try {
      const made = await createBooking({ ...details, requestKey: attempt.current.key })
      if (stale() || show(made)) return

      const result = await pay(made, details, (close) => {
        setStep('paying')
        // someone who paid in a UPI app may come back before Checkout notices
        watch = window.setInterval(() => {
          getBooking(made.reference)
            .then((latest) => latest.status === 'confirmed' && close())
            .catch(() => undefined)
        }, POLL_EVERY)
      })
      clearInterval(watch)
      if (stale()) return

      paid = result !== null
      setStep(paid ? 'checking' : 'sending')
      const latest = result
        ? await verifyPayment(made.reference, result)
        : await getBooking(made.reference)
      if (stale() || show(latest) || paid) return
      setStep('form')
      setError('The payment was not finished. You can try again; you have not been booked yet.')
    } catch (reason) {
      clearInterval(watch)
      if (stale()) return
      // once Razorpay has taken a payment, a failed answer is no reason to ask for it again
      if (paid) return setStep('checking')
      if (reason instanceof ApiError && reason.status === 409) attempt.current.details = ''
      setStep('form')
      setError(messageOf(reason))
    }
  }

  // paid, but not confirmed yet: keep asking for a while
  const reference = booking?.reference
  useEffect(() => {
    if (step !== 'checking' || !reference) return
    const began = Date.now()
    const timer = window.setInterval(() => {
      if (Date.now() - began > POLL_FOR) setStep('late')
      else getBooking(reference).then(show, () => undefined)
    }, POLL_EVERY)
    return () => clearInterval(timer)
  }, [step, reference, show])

  const reset = () => {
    run.current += 1
    // after a finished booking the same details mean another booking
    if (step !== 'form' && step !== 'sending') attempt.current = { details: '', key: '' }
    setStep('form')
    setError(undefined)
    setBooking(undefined)
  }

  return { step, error, booking, submit, reset }
}
