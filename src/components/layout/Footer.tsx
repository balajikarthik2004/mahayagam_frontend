import { CONTACT, EVENT } from '@/data/event'

const LINKS = [
  { label: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { label: CONTACT.phone, href: CONTACT.phoneHref },
  { label: CONTACT.site, href: CONTACT.siteHref },
]

export function Footer() {
  return (
    <footer className="relative grid flex-none grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-10 gap-y-3 bg-[#04060D] px-gutter pt-[clamp(20px,3.2vh,34px)] pb-[max(clamp(20px,3.2vh,34px),env(safe-area-inset-bottom))] text-[14px] leading-[1.5] text-silver small:grid-cols-1 small:gap-1 small:pt-3.5 small:text-[13px]">
      <p>{EVENT.name} is an Oh My God (OMG) event. Yours Spiritually.</p>
      <p className="flex flex-wrap gap-x-7 gap-y-1.5 small:gap-x-5 small:gap-y-1">
        {LINKS.map(({ label, href }) => (
          <a
            key={href}
            href={href}
            className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-[position:0_100%] bg-no-repeat text-ash [transition:background-size_.7s_var(--ease-soft),color_.4s] hover:bg-[length:100%_1px] hover:text-gold-pale small:inline-flex small:min-h-11 small:items-center small:bg-[position:0_78%]"
          >
            {label}
          </a>
        ))}
      </p>
    </footer>
  )
}
