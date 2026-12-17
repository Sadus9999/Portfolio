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
  // Only the text runs on a clock. Stopping the scroll never pauses a sentence.
  function sequence(writers: Array<(progress: number) => void>) {
    let frame = 0
    let state = "idle"
    return (action: "play" | "finish" | "reset" | "wait") => {
      if (!writers.length || action === "wait" || action === state) return
      if (action === "play" && state !== "reset") return
      state = action
      cancelAnimationFrame(frame)
      if (action !== "play") {
        writers.forEach(write => write(action === "finish" ? 1 : 0))
        return
      }
      const start = performance.now()
      const lead = writers.length > 1 ? 1250 : 1850
      function tick(now: number) {
        const elapsed = Math.max(0, now - start)
        writers.forEach((write, i) => {
          const p = i ? (elapsed - lead) / 520 - (i - 1) : elapsed / lead
          write(Math.min(1, Math.max(0, p)))
        })
        if (elapsed < lead + (writers.length - 1) * 520) frame = requestAnimationFrame(tick)
        else state = "finish"
      }
      frame = requestAnimationFrame(tick)
    }
  }
  return { writer, sequence, dispose() {
    if (hidden) CSS.highlights.delete("dg-unwritten")
  } }
}
