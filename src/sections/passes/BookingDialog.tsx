import { useRef, useState, type FormEvent } from 'react'
import { PassIcon } from '@/components/icons/PassIcon'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { FormError } from '@/components/ui/FormError'
import { PassPicture } from '@/components/ui/PassPicture'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { TicketDialog } from '@/components/ui/TicketDialog'
import { MAX_PASSES, type Pass } from '@/data/passes'
import { useBooking } from '@/hooks/useBooking'
import { formatRupees } from '@/lib/format'
import { indianMobile, isName } from '@/lib/validate'

interface BookingDialogProps {
  pass: Pass
  open: boolean
  onClose: () => void
}

/** Booking: how many passes, a name and a WhatsApp number, then the payment and the pass itself. */
export function BookingDialog({ pass, open, onClose }: BookingDialogProps) {
  const [quantity, setQuantity] = useState(1)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [checked, setChecked] = useState({ name: false, phone: false })
  const { step, error, booking, submit, reset } = useBooking()
  const nameInput = useRef<HTMLInputElement>(null)
  const phoneInput = useRef<HTMLInputElement>(null)

  const badName = checked.name && !isName(name)
  const badPhone = checked.phone && !indianMobile(phone)
  const busy = step === 'sending'

  const send = (event: FormEvent) => {
    event.preventDefault()
    const mobile = indianMobile(phone)
    setChecked({ name: !isName(name), phone: !mobile })
    if (!isName(name)) nameInput.current?.focus()
    else if (!mobile) phoneInput.current?.focus()
    else if (!busy) {
      void submit({ pass: pass.id, quantity, name: name.trim(), phone: mobile })
    }
  }

  // the name and number are kept for the next booking; everything else starts afresh
  const close = () => {
    setQuantity(1)
    setChecked({ name: false, phone: false })
    reset()
    onClose()
  }

  const passes = quantity > 1 ? `${quantity} ${pass.name} passes` : `${pass.name} pass`
  const thanks = {
    confirmed: booking && {
      title: `Thank you, ${name.trim().split(/\s+/)[0]}.`,
      text: `Your ${passes} will arrive on WhatsApp at ${phone.trim()}.`,
      more: <PassPicture reference={booking.reference} />,
    },
    checking: {
      title: 'Checking your payment.',
      text: 'This takes a few seconds. Please do not pay again.',
    },
    late: {
      title: 'Your bank is taking longer.',
      text: `You can close this. Once the payment is confirmed, your ${passes} will arrive on WhatsApp at ${phone.trim()}. Please do not pay again.`,
    },
  }

  return (
    <TicketDialog
      id="book"
      open={open}
      onClose={close}
      aside={step === 'paying'}
      icon={<PassIcon name={pass.id} className="book-ico" />}
      title={`${pass.name} pass`}
      subtitle={`${formatRupees(pass.price)} per person, for the full night`}
      thanks={step in thanks ? thanks[step as keyof typeof thanks] : undefined}
    >
      <form className="book-form" noValidate onSubmit={send}>
        <div className="flex items-center justify-between border-b border-[rgba(238,242,248,.08)] pt-0.5 pb-[22px]">
          <span id="book-quantity" className="text-[15px] text-mist">
            Passes
          </span>
          <QuantityStepper
            value={quantity}
            max={MAX_PASSES}
            labelledBy="book-quantity"
            onChange={setQuantity}
          />
        </div>
        <Field
          ref={nameInput}
          id="book-name"
          label="Your name"
          error="Enter your name."
          invalid={badName}
          name="name"
          autoComplete="name"
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Field
          ref={phoneInput}
          id="book-phone"
          label="WhatsApp number"
          error="Enter a 10-digit WhatsApp number."
          invalid={badPhone}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Button
          type="submit"
          variant="lux"
          size="block"
          className="mt-[30px] aria-disabled:opacity-70"
          aria-disabled={busy}
        >
          {busy ? 'Opening the payment' : `Book for ${formatRupees(pass.price * quantity)}`}
        </Button>
        <FormError>{error}</FormError>
        <p className="mt-3.5 text-center text-[12.5px] text-silver">
          We will send your pass on WhatsApp.
        </p>
      </form>
    </TicketDialog>
  )
}
