import catalogue from './passes.json'

export type PassId = 'deepam' | 'rudra' | 'maha'

export interface Pass {
  id: PassId
  name: string
  /** In rupees, for one person. */
  price: number
  includes: string[]
  recommended?: boolean
}

/**
 * `passes.json` is shared with the booking service, which charges these prices. Change its copy,
 * `backend/src/catalogue/passes.json`, at the same time.
 */
export const PASSES = catalogue.passes as Pass[]

/** The most people one booking can be for. */
export const MAX_PASSES = catalogue.maxPerBooking
