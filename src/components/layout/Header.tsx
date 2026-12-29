import { BrandMark } from '@/components/icons/UiIcons'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { EVENT, NAV_LINKS } from '@/data/event'

/** The menu bar. The engine adds `solid` once the opening film is over. On a phone the links get a row of their own. */
export function Header() {
  return (
    <header
      id="nav"
      className="nav fixed inset-x-0 top-0 z-50 flex animate-[fade_1.2s_1.9s_both] items-center gap-7 px-gutter py-[22px] [transition:background_.5s,padding_.5s] solid:bg-[rgba(3,6,15,.92)] solid:py-3 phone:flex-wrap phone:gap-x-4 phone:gap-y-2 phone:bg-linear-[180deg,rgba(3,6,15,.9),rgba(3,6,15,.74)_72%,rgba(3,6,15,0)] phone:pt-3.5 phone:solid:bg-none phone:solid:pt-2.5 phone:solid:pb-1.5"
    >
      <a
        href="#top"
        aria-label={`${EVENT.name}, back to top`}
        className="flex items-center gap-3 text-[16px] font-medium tracking-[.02em]"
      >
        <BrandMark className="h-[17px] w-[26px] text-ash" />
        <span>{EVENT.name}</span>
      </a>
      <nav aria-label="Main" className="ml-auto phone:order-3 phone:ml-0 phone:w-full">
        <ul className="flex gap-1 phone:justify-between">
          {NAV_LINKS.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                className="relative block px-3.5 py-2 text-[14px] text-silver transition-colors duration-400 ease-soft after:absolute after:inset-x-3.5 after:bottom-[5px] after:h-px after:origin-right after:[transform:scaleX(0)] after:bg-current after:[transition:transform_.7s_var(--ease-soft)] hover:text-ash hover:after:origin-left hover:after:[transform:scaleX(1)] phone:-mx-1.5 phone:px-1.5 phone:py-[11px] phone:text-white phone:after:inset-x-0"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <ButtonLink href="#passes" size="sm" className="phone:ml-auto phone:min-h-11">
        Book now
      </ButtonLink>
    </header>
  )
}
