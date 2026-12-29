import { EVENT } from '@/data/event'
import type { Booking, PaymentResult } from './api'

const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'

interface CheckoutOptions {
  key: string
  order_id: string
  amount: number
  currency: 'INR'
  name: string
  description: string
  theme: { color: string }
  prefill: { name: string; contact: string }
  readonly: { contact: boolean }
  handler: (result: PaymentResult) => void
  modal: { ondismiss: () => void }
}

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => { open(): void; close?(): void }
  }
}

let script: Promise<void> | undefined

/** Loads Checkout from Razorpay, once, and only when someone is about to pay. */
function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve()
  script ??= new Promise<void>((resolve, reject) => {
    const tag = document.createElement('script')
    const fail = () => {
      tag.remove()
      script = undefined
      reject(new Error('The payment page could not load. Check your connection and try again.'))
    }
    tag.src = SCRIPT
    tag.onload = () => (window.Razorpay ? resolve() : fail())
    tag.onerror = fail
    document.head.append(tag)
  })
  return script
}

interface Payer {
  name: string
  /** Ten digits. Locked in Checkout, because the pass goes to this number. */
  phone: string
}

/**
 * Opens Razorpay Checkout. Resolves with its signed result, or null when it was closed without one.
 * `onOpen` runs just before it appears, and gets a function that closes it from our side, for when the booking turns out to be paid
 * already: the visitor paid in a UPI app and Checkout has not caught up.
 */
export async function pay(
  booking: Booking,
  payer: Payer,
  onOpen: (close: () => void) => void,
): Promise<PaymentResult | null> {
  const { order } = booking
  if (!order) return null
  await loadCheckout()
  return new Promise((resolve) => {
    if (!window.Razorpay) return resolve(null)
    const checkout = new window.Razorpay({
      key: order.key,
      order_id: order.id,
      amount: booking.total,
      currency: 'INR',
      name: EVENT.name,
      description: `${booking.passName} pass × ${booking.quantity}`,
      theme: { color: '#d11c13' },
      prefill: { name: payer.name, contact: `+91${payer.phone}` },
      readonly: { contact: true },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
    })
    onOpen(() => {
      checkout.close?.()
      resolve(null)
    })
    // our own dialog leaves the screen first: while it is open it keeps the focus to itself
    window.setTimeout(() => checkout.open(), 50)
  })
}
