import { useEffect, useLayoutEffect, type RefObject } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

const STEP = 2200
const FIRST = 2600
const middleX = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2
const middleY = (el: HTMLElement) => el.offsetTop + el.offsetHeight / 2

/** The path from one card to the next: straight along a row, round the corners between rows. */
function link(a: HTMLElement, b: HTMLElement): string {
  if (Math.abs(a.offsetTop - b.offsetTop) < 4) {
    return `M${a.offsetLeft + a.offsetWidth} ${middleY(a)}H${b.offsetLeft}`
  }
  const top = a.offsetTop + a.offsetHeight
  const bottom = b.offsetTop
  const y = (top + bottom) / 2
  const from = middleX(a)
  const to = middleX(b)
  const side = Math.sign(to - from)
  const radius = Math.min(6, y - top)
  return `M${from} ${top}Q${from} ${y} ${from + side * radius} ${y}H${to - side * radius}Q${to} ${y} ${to} ${bottom}`
}

/** One gold line through all the cards, in order, also where they stand in rows. */
function drawThread(list: HTMLElement, cards: HTMLElement[]): void {
  const d = cards
    .slice(1)
    .map((card, i) => link(cards[i], card))
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${list.offsetWidth}" height="${list.offsetHeight}"><path d="${d}" fill="none" stroke="#EBC57C" stroke-width="1.5"/></svg>`
  list.style.background = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0 no-repeat`
}

/** Puts the gold selection over one card. */
function select(list: HTMLElement, cards: HTMLElement[], index: number): void {
  const card = cards[index]
  cards.forEach((el, i) => el.classList.toggle('on', i === index))
  list.style.setProperty('--x', `${card.offsetLeft}px`)
  list.style.setProperty('--y', `${card.offsetTop}px`)
  list.style.setProperty('--w', `${card.offsetWidth}px`)
  list.style.setProperty('--h', `${card.offsetHeight}px`)
}

/** Threads the cards of a list together, and picks them out one after the other while the first screen is up. */
export function useHighlightThread(ref: RefObject<HTMLUListElement>): void {
  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const cards = [...list.children] as HTMLElement[]
    const draw = () => drawThread(list, cards)
    draw()
    void document.fonts.ready.then(draw)
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [ref])

  useEffect(() => {
    const list = ref.current
    if (!list || prefersReducedMotion) return
    const cards = [...list.children] as HTMLElement[]
    let index = 0
    let timer = 0
    const place = () => select(list, cards, index)
    const advance = () => {
      const outOfSight = document.hidden || scrollY > innerHeight * 0.4
      if (!outOfSight) {
        index = (index + 1) % cards.length
        place()
      }
      timer = window.setTimeout(advance, STEP)
    }
    timer = window.setTimeout(() => {
      place()
      list.classList.add('go')
      timer = window.setTimeout(advance, STEP)
    }, FIRST)
    window.addEventListener('resize', place)
    void document.fonts.ready.then(place)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', place)
    }
  }, [ref])
}
