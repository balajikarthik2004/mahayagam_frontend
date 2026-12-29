import { createRuntime } from './core/runtime'
import { $ } from './core/dom'
import { mountDawn } from './dawn'
import { mountHero } from './hero'
import { mountMeet } from './meet'
import { mountBrushStroke } from './brushStroke'
import { mountProgramme } from './programme'
import { mountReveals } from './reveals'
import { mountScroll } from './scroll'
import { mountSky } from './sky'
import { mountWays } from './ways'
import { createWays } from './ways/position'

/** A scene that cannot run is taken off the page; the rest of the page works without it. */
const hideOnError = (selector: string) => (error: unknown) => {
  console.error(`Scene ${selector} is off:`, error)
  $(selector).style.display = 'none'
}

/**
 * Brings the rendered page to life. React owns the markup and the forms; the engine owns everything that moves
 * with the scroll. Returns a function that stops it all and takes its listeners away.
 */
export function startEngine(): () => void {
  const rt = createRuntime()
  const { scope, reducedMotion } = rt
  const ways = createWays(rt)

  if (!reducedMotion) {
    mountReveals(rt)
    mountMeet(rt)
  }
  const programme = mountProgramme(rt)
  mountWays(rt, ways)
  mountSky(rt)
  const { store } = mountHero(rt)
  if (!reducedMotion) mountScroll(rt, programme, ways)
  mountBrushStroke(rt)
  mountDawn(rt)

  import('./trishul')
    .then(({ mountTrishul }) => {
      if (scope.active) mountTrishul(rt, store, ways)
    })
    .catch(hideOnError('#trishul'))
  import('./passes')
    .then(({ mountPassTrishul }) => {
      if (scope.active) mountPassTrishul(rt)
    })
    .catch(hideOnError('#pass-trishul'))

  return () => scope.dispose()
}
