// Native input owns the scroll. Only finish a handoff after the gesture and inertia stop.
export function sectionScroll(sections: HTMLElement[], viewport: HTMLElement, motion: MediaQueryList) {
  let timer = 0
  let frame = 0
  let touching = false
  let direction = 0
  let previous = window.scrollY

  function cancel() {
    window.clearTimeout(timer)
    cancelAnimationFrame(frame)
    direction = 0
    previous = window.scrollY
  }

  function settle() {
    const sign = direction
    cancel()
    if (!sign || touching || motion.matches || (window.visualViewport?.scale ?? 1) !== 1) return
    const height = parseFloat(getComputedStyle(viewport).minHeight) || window.innerHeight
    const start = window.scrollY
    // A tall section has a free reading range between its top and its last screen.
    for (let i = 1; i < sections.length; i++) {
      const next = sections[i].getBoundingClientRect().top
      if (next <= 1 || next >= height - 1) continue
      const travelled = sign > 0 ? height - next : next
      const advance = travelled >= Math.min(88, height * .13)
      const down = sign > 0 ? advance : !advance
      const end = Math.min(document.documentElement.scrollHeight - window.innerHeight,
        Math.max(0, start + next - (down ? 0 : height)))
      const distance = end - start
      if (Math.abs(distance) < 2) return
      const duration = 300 + 540 * Math.abs(distance) / height
      const began = performance.now()
      function tick(now: number) {
        const t = Math.min(1, Math.max(0, (now - began) / duration))
        const eased = t * t * t * (10 + t * (6 * t - 15))
        window.scrollTo({ top: start + distance * eased, behavior: "instant" })
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
      return
    }
  }

  function queue() {
    window.clearTimeout(timer)
    if (!touching && direction) timer = window.setTimeout(settle, 110)
  }
  function wheel(event: WheelEvent) {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    cancel()
    direction = Math.sign(event.deltaY)
    queue()
  }
  function touchStart() {
    cancel()
    touching = true
  }
  function touchEnd(event: TouchEvent) {
    touching = event.touches.length > 0
    queue()
  }
  function scroll() {
    const y = window.scrollY
    if ((touching || direction) && Math.abs(y - previous) > 1) direction = Math.sign(y - previous)
    previous = y
    queue()
  }

  const controller = new AbortController()
  const options = { passive: true, signal: controller.signal }
  window.addEventListener("wheel", wheel, options)
  window.addEventListener("touchstart", touchStart, options)
  window.addEventListener("touchend", touchEnd, options)
  window.addEventListener("touchcancel", touchEnd, options)
  window.addEventListener("scroll", scroll, options)
  for (const event of ["pointerdown", "keydown", "hashchange", "pagehide", "focusin"]) {
    window.addEventListener(event, cancel, options)
  }
  motion.addEventListener("change", cancel, options)
  return () => {
    controller.abort()
    cancel()
  }
}
