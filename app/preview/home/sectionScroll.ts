export const clamp = (n: number) => Math.min(1, Math.max(0, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Desktop uses 12 columns for horizontal positions and spans. Vertical values
// are percentages of the available board height. Mobile uses percentages throughout.
type Box = [number, number, number, number]
const row: Box[] = [[0,15,4,45.25], [4,9.3,5,56.6], [9,15,3,45.25]]
const desktop: Box[][] = [
  [[2.7,15.5,6.6,76]],
  [[.7,27.5,4,45.25], [4.7,12,6.6,76]],
  row,
  [...row, [2,70.3,6,37]],
  [...row, [2,70.3,3,18], [5,70.3,6.2,37]],
  [...row, [0,70.3,3,18], [3,70.3,5,29.7]],
]
const pair: Box[] = [[0,17,48.5,25], [51.5,15,48.5,29]]
const mobile: Box[][] = [
  [[6,21,88,58]],
  [[0,25,39,23], [42,17,58,39]],
  [...pair, [0,46,63,34]],
  [...pair, [0,46,40,25], [43,46,57,27]],
  [...pair, [0,46,48.5,25], [51.5,46,48.5,25], [0,74,68,25]],
  [...pair, [0,46,48.5,25], [51.5,46,48.5,25], [0,74,48.5,25]],
]

function reveal(item: HTMLElement, amount: number) {
  if (item.inert !== (amount < .05)) item.inert = amount < .05
  item.style.setProperty("--alpha", String(amount))
}

export function portfolio(cards: HTMLElement[], button: HTMLElement, p: number, portrait: boolean) {
  const frames = portrait ? mobile : desktop
  // The lower row and CTA move further, so reserve more scroll for each of them.
  const first = Math.min(3, cards.length)
  const units = p * (first + (cards.length + 1 - first) * 1.25)
  const time = units <= first ? units : first + (units - first) / 1.25
  const index = Math.min(cards.length, Math.floor(time))
  const frame = index === cards.length ? frames[5] : frames[index]
  const last = frames[index - 1]
  const t = clamp((time - index) / .94)
  const ease = t * t * (3 - 2 * t)
  cards.forEach((card, i) => {
    const box = frame[i]
    const before = last?.[i]
    reveal(card, !box ? 0 : before ? 1 : ease)
    if (!box) return
    const [x,y,w,h] = box.map((v,j) => mix(before?.[j] ?? v, v, ease))
    // Bring a new neighbour in alongside the shrinking card, never over its caption.
    const left = last?.[i - 1]
    const joinsRow = !before && left && (index === 1 || (portrait ? index === 3 : index === 2 || index === 4))
    const startX = joinsRow ? left[0] + left[2] + (portrait ? 3 : 0) : x
    const position = mix(startX, x, ease)
    card.style.setProperty("--x", portrait ? position + "%" : `calc(${position} * var(--column-step))`)
    card.style.setProperty("--y", y + "%")
    card.style.setProperty("--w", portrait ? w + "%" : `calc(${w} * var(--column-step) - var(--tile-gap))`)
    card.style.setProperty("--h", h + "%")
  })
  reveal(button, index === cards.length ? ease : 0)
}

export function stack(cards: HTMLElement[], p: number, services: boolean) {
  const time = p * cards.length
  cards.forEach((card, i) => {
    const alpha = clamp(time - i)
    reveal(card, alpha)
    // Case studies enter their own grid cells in CMS order.
    if (!services) return
    const x = i - Math.max(0, time - 1) / 2
    card.style.setProperty("--x", `calc(${x} * (100% + var(--tile-gap)) + ${25 * (1 - alpha)}%)`)
    card.style.zIndex = String(i + 1)
  })
}
