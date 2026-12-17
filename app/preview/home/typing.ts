// Keep the full accessible text and its line breaks while hiding the unwritten suffix.
export function createTyping() {
  const hidden = typeof Highlight === "function" ? new Highlight() : null
  if (hidden) CSS.highlights.set("dg-unwritten", hidden)

  function writer(element: HTMLElement) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const chars: [Node, number][] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      let offset = 0
      for (const c of node.textContent ?? "") {
        chars.push([node, offset])
        offset += c.length
      }
    }
    const rest = document.createRange()
    rest.selectNodeContents(element)
    let last = -1
    return (progress: number) => {
      const i = Math.floor(progress * chars.length)
      if (!hidden || i === last) return
      last = i
      element.toggleAttribute("data-writing", i < chars.length)
      if (i === chars.length) hidden.delete(rest)
      else {
        rest.setStart(...chars[i])
        hidden.add(rest)
      }
    }
  }
  return { writer, dispose() {
    if (hidden) CSS.highlights.delete("dg-unwritten")
  } }
}
