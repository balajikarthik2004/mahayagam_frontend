export interface Speaker {
  name: string
  role: string
  /** One sentence, shown when the card is pointed at or tapped. */
  bio: string
  /** Holds the place until the photo is there, or if it fails to load. */
  initials: string
  /** In `public/img/speakers`. Best: background cut out, 900x980, hair 50px from the top, head about 560px tall. */
  photo: string
  /** A small label at the top of the card. */
  badge?: string
  /** The photo has its own background and fills the card. */
  fullPhoto?: boolean
}

/** Shown in this order: the first three are the headline names, then the other four. */
export const SPEAKERS: Speaker[] = [
  {
    name: 'SP Charan',
    role: 'Playback Singer · Actor · Producer',
    bio: 'SP Charan is an Indian playback singer, actor and film producer, known for his powerful voice and his work in Tamil and Telugu cinema.',
    initials: 'SC',
    photo: 'sp-charan.jpg',
    badge: 'Special Guest',
    fullPhoto: true,
  },
  {
    name: 'Erode Mahesh',
    role: 'Comedian · TV Host · Actor',
    bio: 'Erode Mahesh is a stand-up comedian, TV host and actor, loved for his quick wit and his ability to make audiences laugh.',
    initials: 'EM',
    photo: 'erode-mahesh.webp',
  },
  {
    name: 'G. Gnanasambandam',
    role: 'Professor · Tamil Orator',
    bio: 'Professor G. Gnanasambandam is a renowned Tamil speaker and professor, known for his captivating spiritual and literary discourses.',
    initials: 'GG',
    photo: 'g-gnanasambandam.webp',
  },
  {
    name: 'Aranthangi Nisha',
    role: 'Comedian · Actress · TV Host',
    bio: 'Aranthangi Nisha is a stand-up comedian, film actress and TV personality, known for her bold humour and quick wit.',
    initials: 'AN',
    photo: 'aranthangi-nisha.webp',
  },
  {
    name: 'Kabila Vishalakshi',
    role: 'Motivational Speaker · Orator',
    bio: 'Kabila Vishalakshi is a Tamil motivational speaker and pattimandram orator, known for inspiring audiences with her powerful words.',
    initials: 'KV',
    photo: 'kabila-vishalakshi.webp',
  },
  {
    name: 'Britto',
    role: 'Tamil Speaker · TV Personality',
    bio: 'Vijay TV Britto is a popular Tamil speaker and television personality, known for his sharp humour and engaging stage presence.',
    initials: 'B',
    photo: 'britto.webp',
  },
  {
    name: 'Palani',
    role: 'Comedian · TV Personality',
    bio: 'KPY Palani is a Tamil television personality and comedian, known for his humour and lively stage presence.',
    initials: 'P',
    photo: 'palani.webp',
  },
]
