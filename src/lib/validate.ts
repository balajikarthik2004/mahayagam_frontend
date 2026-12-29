export const isName = (text: string): boolean => text.trim().length > 0

/**
 * An Indian mobile number as 10 digits, or null. Spaces, hyphens, brackets, +91 and a leading 0 are
 * fine. The booking service applies the same rule.
 */
export function indianMobile(text: string): string | null {
  if (!/^\+?[\d\s()-]+$/.test(text.trim())) return null
  const digits = text
    .replace(/\D/g, '')
    .replace(/^91(?=\d{10}$)/, '')
    .replace(/^0(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

export const isEmail = (text: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim())
