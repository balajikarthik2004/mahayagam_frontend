export interface Speaker {
  name: string
  role: string
  /** Holds the place until the photo is there, or if it fails to load. */
  initials: string
  /** In `public/img/speakers`. Best: background cut out, 900x980, hair 50px from the top, head about 560px tall. */
  photo: string
}

/** Shown three at a time, in this order; the first three are the headline names. */
export const SPEAKERS: Speaker[] = [
  {
    name: 'Erode Mahesh',
    role: 'Comedian and TV personality',
    initials: 'EM',
    photo: 'erode-mahesh.webp',
  },
  {
    name: 'G. Gnanasambandam',
    role: 'Professor and Tamil speaker',
    initials: 'GG',
    photo: 'g-gnanasambandam.webp',
  },
  {
    name: 'Aranthangi Nisha',
    role: 'Comedian and TV personality',
    initials: 'AN',
    photo: 'aranthangi-nisha.webp',
  },
  { name: 'Britto', role: 'Speaker', initials: 'B', photo: 'britto.webp' },
  {
    name: 'Kabila Vishalakshi',
    role: 'Speaker',
    initials: 'KV',
    photo: 'kabila-vishalakshi.webp',
  },
  { name: 'Palani', role: 'Speaker', initials: 'P', photo: 'palani.webp' },
]
