export const clamp = (n: number) => Math.min(1, Math.max(0, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Left, top, width and height in percentages of the artwork.
type Box = [number, number, number, number]
const row: Box[] = [[0,15,32,45.25], [34,9.3,40.5,56.6], [76.5,15,23.5,45.25]]
const desktop: Box[][] = [
  [[23,15.5,54,76]],
  [[6,27.5,32,45.25], [40,12,54.5,76]],
  row,
  [...row, [17,70.3,48.5,37]],
  [...row, [17,70.3,23.5,18], [42.5,70.3,50.5,37]],
  [...row, [0,70.3,23.5,18], [25.5,70.3,40.5,29.7]],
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
  item.inert = amount < .05
  item.style.setProperty("--alpha", String(amount))
}

export function portfolio(cards: HTMLElement[], button: HTMLElement, p: number, portrait: boolean) {
  const frames = portrait ? mobile : desktop
  const time = p * (cards.length + 1)
  const index = Math.min(cards.length, Math.floor(time))
  const frame = index === cards.length ? frames[5] : frames[index]
  const last = frames[index - 1]
  const t = clamp((time - index) / .84)
  const ease = t * t * (3 - 2 * t)
  cards.forEach((card, i) => {
    const box = frame[i]
    const before = last?.[i]
    // Give the previous project room to shrink before its neighbour fills the gap.
    const arrival = index === 1 || index === 2 || index === 4 ? clamp((ease - .4) / .6) : ease
    reveal(card, !box ? 0 : before ? 1 : arrival)
    if (!box) return
    const [x,y,w,h] = box.map((v,j) => mix(before?.[j] ?? v, v, ease))
    card.style.setProperty("--x", x + "%")
    card.style.setProperty("--y", y + "%")
    card.style.setProperty("--w", w + "%")
    card.style.setProperty("--h", h + "%")
  })
  reveal(button, index === cards.length ? ease : 0)
}

export function stack(cards: HTMLElement[], p: number, services: boolean) {
  const time = p * cards.length
  cards.forEach((card, i) => {
    const alpha = clamp(time - i)
    const age = Math.max(0, time - i - 1)
    reveal(card, alpha)
    const x = services ? (i - Math.max(0, time - 1) / 2) * 105
      : -85 * clamp(age) + 170 * clamp(age - 1)
    card.style.setProperty("--x", (x + 25 * (1 - alpha)) + "%")
    card.style.setProperty("--age", String(age))
    card.style.setProperty("--size", String(services ? 1 : 1 - .43 * clamp(age)))
    card.style.zIndex = String(i + 1)
    card.toggleAttribute("data-front", age < .5)
  })
}
