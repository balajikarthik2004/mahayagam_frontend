/** The event itself. Dates and contact details are read from here everywhere on the page. */
export const EVENT = {
  name: 'Mahayagam 2.0',
  date: 'Saturday, 6 March 2027',
  hours: '6 PM to 6 AM',
  venue: 'Adhiyaman College',
  city: 'Hosur',
  /** 6 PM and 6 AM in Hosur (UTC+5:30). */
  startsAt: Date.UTC(2027, 2, 6, 12, 30),
  endsAt: Date.UTC(2027, 2, 7, 0, 30),
} as const

export const CONTACT = {
  email: 'team@omgofficial.com',
  phone: '+91 86672 83590',
  phoneHref: 'tel:+918667283590',
  whatsapp: 'https://wa.me/918667283590',
  site: 'omgofficial.com',
  siteHref: 'https://omgofficial.com',
} as const

/** The menu. `#speakers` and `#programme` are places inside pinned scenes, not the start of a section. */
export const NAV_LINKS = [
  { label: 'Speakers', href: '#speakers' },
  { label: 'Awards', href: '#awards' },
  { label: 'Programme', href: '#programme' },
  { label: 'Passes', href: '#passes' },
  { label: 'Sponsor', href: '#partners' },
] as const

export const HIGHLIGHTS = [
  'Spiritual pattimandram',
  'Bhajan jamming',
  'Spiritual discourse',
  'Vedic chanting',
  'Ganga Aarti',
] as const
