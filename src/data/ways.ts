import type { WayIconName } from '@/components/icons/WayIcon'

export interface Way {
  title: string
  text: string
  icon: WayIconName
  /** In `public/img/ways`. */
  image: string
  alt: string
}

/** What you can do there. The engine has a light, a depth map and a colour for each, in this order. */
export const WAYS: Way[] = [
  {
    title: 'Spiritual pattimandram',
    text: 'Two teams debate a spiritual topic in Tamil style, with plenty of humour.',
    icon: 'debate',
    image: 'pattimandram-3d.webp',
    alt: 'Illustration: Lord Shiva on a golden throne as judge between two laughing teams at a debate',
  },
  {
    title: 'Bhajan jamming',
    text: 'Sing along with everyone. You don’t need to be a singer.',
    icon: 'music',
    image: 'bhajan-3d.webp',
    alt: 'Illustration: Lord Shiva plays the guitar while Ganesha, Parvati, Krishna and Hanuman play and sing along',
  },
  {
    title: 'Spiritual discourse',
    text: 'Sit back and listen to a talk on Lord Shiva and our traditions.',
    icon: 'teacher',
    image: 'discourse-3d.webp',
    alt: 'Illustration: Lord Shiva teaches from a holy book, with Nandi beside him and families listening around him',
  },
  {
    title: 'Vedic chanting',
    text: 'Listen to pandits chant for Lord Shiva, and join in.',
    icon: 'scripture',
    image: 'chanting-3d.webp',
    alt: 'Illustration: six pandits chant from holy books on both sides of a garlanded Shiva lingam, Lord Shiva in meditation behind it',
  },
  {
    title: 'Ganga Aarti',
    text: 'Join the offering of lamps to Mother Ganga before sunrise.',
    icon: 'lamp',
    image: 'ganga-aarti-3d.webp',
    alt: 'Illustration: Lord Shiva and four young priests raise flaming aarti lamps on the river steps, small lamps floating in front',
  },
]
