import type { ReactNode } from 'react'

export interface Question {
  question: string
  answer: ReactNode
}

export const QUESTIONS: Question[] = [
  {
    question: 'Do I have to stay the full night?',
    answer: 'No. You can come and leave when you like.',
  },
  {
    question: 'Is food included?',
    answer: 'Yes. Vegetarian dinner is served from 7:30 PM to 8:15 PM.',
  },
  {
    question: 'Can I bring children?',
    answer: 'Yes, families are welcome. We will share the entry rules for children soon.',
  },
  {
    question: 'How will I get my pass?',
    answer: (
      <>
        <a href="#passes">Book and pay on this page.</a> Your pass comes to your WhatsApp. Show it
        at the gate.
      </>
    ),
  },
  {
    question: 'What should I wear?',
    answer: 'Comfortable traditional clothes. Bring a shawl, as it can get cold at night.',
  },
]
