/** The URL of a file in `public/`, whatever base path the site is deployed under. */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path}`
