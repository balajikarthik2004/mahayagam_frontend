import type { ProgrammeIconName } from '@/components/icons/ProgrammeIcon'

export interface ProgrammeEvent {
  time: string
  title: string
  text: string
  icon: ProgrammeIconName
}

/** The night's order. The engine has a wave of light for each, in this order (`engine/programme/waves.ts`). */
export const PROGRAMME: ProgrammeEvent[] = [
  {
    time: '6:00 PM',
    title: 'Vedic chanting',
    text: 'The night begins. Listen to pandits chant for Lord Shiva, and join in.',
    icon: 'bell',
  },
  {
    time: '6:30 PM',
    title: 'Spiritual discourse',
    text: 'Sit back and listen to a talk on Lord Shiva and our traditions.',
    icon: 'book',
  },
  {
    time: '7:30 PM',
    title: 'Dinner',
    text: 'A vegetarian dinner, before the long night ahead.',
    icon: 'meal',
  },
  {
    time: '8:15 PM',
    title: 'Celebrity concert',
    text: 'Live music on stage.',
    icon: 'microphone',
  },
  {
    time: '9:30 PM',
    title: 'Spiritual pattimandram',
    text: 'Two hours of friendly debate with our guest speakers, with plenty of humour.',
    icon: 'debate',
  },
  {
    time: '11:30 PM',
    title: 'Midnight chanting and meditation',
    text: 'Chant together, then sit quietly and meditate at midnight.',
    icon: 'lotus',
  },
  {
    time: '12:30 AM',
    title: 'Spiritual quiz',
    text: 'Test what you know about Lord Shiva and our stories.',
    icon: 'question',
  },
  {
    time: '1:30 AM',
    title: 'OMG Band',
    text: 'Live band music through the late night.',
    icon: 'music',
  },
  {
    time: 'Time TBC',
    title: 'Award ceremony',
    text: 'Honouring the winners of The OMG Spiritual Superstar Awards.',
    icon: 'trophy',
  },
  {
    time: '5:00 AM',
    title: 'Vedic chanting, Mangal Aarti and Ganga Aarti',
    text: 'The night ends with chanting and the offering of lamps before sunrise.',
    icon: 'lamp',
  },
]
