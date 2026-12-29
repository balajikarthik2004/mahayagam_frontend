import { CONTACT, EVENT } from '@/data/event'

/** 20270306T123000Z */
const stamp = (time: number): string =>
  new Date(time).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')

/** Commas are separators in a calendar file. */
const escape = (text: string): string => text.replace(/,/g, '\\,')

const lines = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  `PRODID:-//OMG//${EVENT.name}//EN`,
  'BEGIN:VEVENT',
  `UID:mahayagam-2-0-2027@${CONTACT.site}`,
  'DTSTAMP:20261217T000000Z',
  `DTSTART:${stamp(EVENT.startsAt)}`,
  `DTEND:${stamp(EVENT.endsAt)}`,
  `SUMMARY:${escape(`${EVENT.name}, Maha Shivarathri night`)}`,
  `LOCATION:${escape(`${EVENT.venue}, ${EVENT.city}`)}`,
  `DESCRIPTION:${escape(`A full night of prayer, music and debate on Maha Shivarathri, ${EVENT.hours}.`)}`,
  'END:VEVENT',
  'END:VCALENDAR',
  '',
]

/** Props for a link that saves the night to the visitor's calendar. */
export const calendarLink = {
  href: `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`,
  download: 'mahayagam-2-0.ics',
}
