import { useRef, useState, type FormEvent } from 'react'
import { PartnerEmblem } from '@/components/icons/PartnerEmblem'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { TicketDialog } from '@/components/ui/TicketDialog'
import type { PartnerTier } from '@/data/partners'
import { askForSponsorDetails } from '@/lib/api'
import { isEmail, isName } from '@/lib/validate'

interface SponsorDialogProps {
  tier: PartnerTier
  open: boolean
  onClose: () => void
}

/** Asks for the sponsor details of the chosen way in, on a ticket with its emblem. */
export function SponsorDialog({ tier, open, onClose }: SponsorDialogProps) {
  const [brand, setBrand] = useState('')
  const [email, setEmail] = useState('')
  const [checked, setChecked] = useState({ brand: false, email: false })
  const [step, setStep] = useState<'form' | 'sending' | 'sent'>('form')
  const [error, setError] = useState<string>()
  const brandInput = useRef<HTMLInputElement>(null)
  const emailInput = useRef<HTMLInputElement>(null)

  const badBrand = checked.brand && !isName(brand)
  const badEmail = checked.email && !isEmail(email)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (step === 'sending') return
    setChecked({ brand: !isName(brand), email: !isEmail(email) })
    if (!isName(brand)) return brandInput.current?.focus()
    if (!isEmail(email)) return emailInput.current?.focus()
    setStep('sending')
    setError(undefined)
    try {
      await askForSponsorDetails({ tier: tier.name, brand: brand.trim(), email: email.trim() })
      setStep('sent')
    } catch (reason) {
      setStep('form')
      setError((reason as Error).message)
    }
  }

  const reset = () => {
    setChecked({ brand: false, email: false })
    setStep('form')
    setError(undefined)
    onClose()
  }

  const thanks = {
    title: 'Thank you.',
    text: `Our team will send the ${tier.name} details to ${email.trim()}.`,
  }

  return (
    <TicketDialog
      id="sponsor"
      className="pt-dlg"
      open={open}
      onClose={reset}
      icon={<PartnerEmblem name={tier.emblem} className="book-ico" />}
      title={tier.name}
      subtitle={tier.text}
      thanks={step === 'sent' ? thanks : undefined}
    >
      <form className="book-form" noValidate onSubmit={submit}>
        <Field
          ref={brandInput}
          id="sponsor-brand"
          label="Brand"
          error="Enter your brand's name."
          invalid={badBrand}
          name="brand"
          autoComplete="organization"
          required
          maxLength={120}
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />
        <Field
          ref={emailInput}
          id="sponsor-email"
          label="Your email"
          error="Enter an email address, like name@brand.com."
          invalid={badEmail}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@brand.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button
          type="submit"
          variant="gold"
          size="block"
          className="mt-[30px] aria-disabled:opacity-70"
          aria-disabled={step === 'sending'}
        >
          {step === 'sending' ? 'Sending' : 'Ask for sponsor details'}
        </Button>
        <FormError>{error}</FormError>
        <p className="mt-3.5 text-center text-[12.5px] text-silver">
          Our team will email you the sponsor details.
        </p>
      </form>
    </TicketDialog>
  )
}
