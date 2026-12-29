import type { PassId } from '@/data/passes'

/** Where the booking service's public routes are. Vite passes `/api` on to it during development. */
const BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '')
const TIMEOUT = 20_000
const OFFLINE = 'We could not reach the booking service. Check your connection and try again.'

export interface Booking {
  reference: string
  pass: PassId
  passName: string
  quantity: number
  /** In paise. */
  total: number
  status: 'pending' | 'confirmed' | 'cancelled'
  /** The Razorpay order, while there is something to pay. */
  order?: { id: string; key: string }
}

export interface BookingRequest {
  requestKey: string
  pass: PassId
  quantity: number
  name: string
  phone: string
}

/** What Razorpay Checkout returns after a payment. */
export interface PaymentResult {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

/** A refusal with words for the visitor. `status` is 0 when the service was not reached. */
export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let response: Response
  let answer: unknown
  try {
    response = await fetch(`${BASE}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT),
    })
    answer = await response.json()
  } catch {
    // no answer, or one that is not ours, such as a proxy's error page
    throw new ApiError(OFFLINE, 0)
  }
  if (!response.ok) {
    const { message } = (answer ?? {}) as { message?: unknown }
    // the forms check every field first, so a 400 says nothing a visitor could act on
    const text = typeof message === 'string' && response.status !== 400 ? message : undefined
    throw new ApiError(
      text ?? 'Something in the form is not right. Check it and try again.',
      response.status,
    )
  }
  return answer as T
}

export const createBooking = (booking: BookingRequest) => request<Booking>('/bookings', booking)

export const getBooking = (reference: string) =>
  request<Booking>(`/bookings/${encodeURIComponent(reference)}`)

export const verifyPayment = (reference: string, result: PaymentResult) =>
  request<Booking>(`/bookings/${encodeURIComponent(reference)}/verify`, result)

export const passImage = (reference: string): string =>
  `${BASE}/bookings/${encodeURIComponent(reference)}/pass.png`

export const askForSponsorDetails = (enquiry: { tier: string; brand: string; email: string }) =>
  request<{ received: true }>('/sponsors', enquiry)
