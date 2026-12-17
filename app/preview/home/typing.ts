// A range hides the unwritten suffix without reflowing lines or splitting the accessible text.
export function createTyping() {
  const running = new Map<HTMLElement, () => void>()
  const hidden = typeof Highlight === "function" ? new Highlight() : null
  const cursor = hidden && new Highlight()
  if (hidden && cursor) {
    CSS.highlights.set("dg-unwritten", hidden)
    CSS.highlights.set("dg-cursor", cursor)
  }

  function play(element: HTMLElement, duration: number, delay = 0) {
    if (!hidden || !cursor) return
    running.get(element)?.()
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const chars: [Node, number, number][] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      let offset = 0
      for (const c of node.textContent ?? "") {
        chars.push([node, offset, offset + c.length])
        offset += c.length
      }
    }
    if (!chars.length) return
    const rest = document.createRange(), caret = document.createRange()
    rest.selectNodeContents(element)
    element.setAttribute("data-writing", "")
    hidden.add(rest)
    const start = performance.now() + delay
    let frame = 0, last = -1
    function finish() {
      cancelAnimationFrame(frame)
      hidden?.delete(rest)
      cursor?.delete(caret)
      element.removeAttribute("data-writing")
      running.delete(element)
    }
    running.set(element, finish)
    function tick(now: number) {
      const i = Math.floor((now - start) / duration * chars.length)
      if (i >= chars.length) return finish()
      if (i >= 0 && last !== i) {
        const [node, from, to] = chars[i]
        rest.setStart(node, to)
        caret.setStart(node, from)
        caret.setEnd(node, to)
        cursor?.add(caret)
        last = i
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  function finish() {
    for (const stop of running.values()) stop()
  }
  return { play, finish, dispose() {
    finish()
    if (hidden) {
      CSS.highlights.delete("dg-unwritten")
      CSS.highlights.delete("dg-cursor")
    }
  } }
}
