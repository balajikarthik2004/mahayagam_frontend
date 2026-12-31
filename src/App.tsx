import { useState } from 'react'
import { Backdrop } from '@/components/layout/Backdrop'
import { Header } from '@/components/layout/Header'
import { ScrollControls } from '@/components/layout/ScrollControls'
import { PASSES, type PassId } from '@/data/passes'
import { useEngine } from '@/hooks/useEngine'
import { prefersReducedMotion } from '@/lib/motion'
import { AwardsSection } from '@/sections/awards/AwardsSection'
import { CountdownSection } from '@/sections/countdown/CountdownSection'
import { FaqSection } from '@/sections/faq/FaqSection'
import { Finale } from '@/sections/finale/Finale'
import { Hero } from '@/sections/hero/Hero'
import { PartnersSection } from '@/sections/partners/PartnersSection'
import { BookingDialog } from '@/sections/passes/BookingDialog'
import { PassDialog } from '@/sections/passes/PassDialog'
import { PassesSection } from '@/sections/passes/PassesSection'
import { ProgrammeSection } from '@/sections/programme/ProgrammeSection'
import { SpeakerList } from '@/sections/speakers/SpeakerList'
import { SpeakerStage } from '@/sections/speakers/SpeakerStage'
import { WaysSection } from '@/sections/ways/WaysSection'

/** A QR code or a WhatsApp message opens the page with the booking's reference. */
const bookedPass = new URLSearchParams(window.location.search).get('pass')

export function App() {
  const [pass, setPass] = useState(PASSES[0])
  const [booking, setBooking] = useState(false)
  useEngine()

  const book = (id: PassId) => {
    setPass(PASSES.find((p) => p.id === id) ?? PASSES[0])
    setBooking(true)
  }

  return (
    <>
      <Backdrop />
      <Header />
      <main>
        <Hero />
        <CountdownSection />
        {prefersReducedMotion ? <SpeakerList /> : <SpeakerStage />}
        <WaysSection />
        <AwardsSection />
        <ProgrammeSection />
        <PassesSection onBook={book} />
        <PartnersSection />
        <FaqSection />
      </main>
      <Finale />
      {!prefersReducedMotion && <ScrollControls />}
      <BookingDialog pass={pass} open={booking} onClose={() => setBooking(false)} />
      {bookedPass && <PassDialog reference={bookedPass} />}
    </>
  )
}
