import { ArrowDownIcon } from '@/components/icons/UiIcons'

/** The gold line that shows how far down the page you are, and the round button to the next section. */
export function ScrollControls() {
  return (
    <>
      <i
        id="go-far"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-51 h-[3px] origin-top-left [transform:scaleX(0)] bg-linear-[90deg,#B97A28,var(--color-gold-bright)] will-change-transform"
      />
      <button
        id="go-next"
        type="button"
        aria-label="Next section"
        className="fixed right-[max(14px,calc(var(--spacing-gutter)*.5-23px))] bottom-[22px] z-20 grid size-[46px] place-items-center rounded-full bg-[rgba(9,14,32,.82)] text-gold-bright shadow-[inset_0_0_0_1px_rgba(242,205,130,.5)] [transition:opacity_.4s,background_.3s] hover:bg-[#1A2140] focus-visible:outline-offset-3 focus-visible:outline-gold-bright phone:hidden tall:hidden [&.end]:pointer-events-none [&.end]:opacity-0 [@media(hover:none)]:hidden"
      >
        <ArrowDownIcon className="size-5" />
      </button>
    </>
  )
}
