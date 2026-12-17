// One wheel burst or vertical swipe advances one stop, regardless of its momentum.
export function sectionScroll(stops: () => number[], motion: MediaQueryList) {
  let frame = 0, busy = false, lastWheel = -Infinity, delta = 0
  let touch: { x: number; y: number } | null = null
  const controller = new AbortController()
  const { signal } = controller
  const disabled = () => motion.matches || (window.visualViewport?.scale ?? 1) !== 1 ||
    !!document.querySelector(".home-mobile-nav[open], dialog[open]")

  function cancel() {
    cancelAnimationFrame(frame)
    busy = false
    delta = 0
  }
  function advance(sign: number) {
    if (busy) return
    const y = window.scrollY
    const points = stops()
    const destination = (sign > 0 ? points : points.reverse()).find(p => (p - y) * sign > 2)
    if (destination === undefined) return
    const target = destination
    const start = performance.now()
    const duration = 1080 + Math.min(280, Math.abs(target - y) / innerHeight * 280)
    busy = true
    function animate(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration))
      const eased = t ** 3 * (10 + t * (6 * t - 15))
      window.scrollTo({ top: y + (target - y) * eased, behavior: "instant" })
      if (t < 1) frame = requestAnimationFrame(animate)
      else busy = false
    }
    frame = requestAnimationFrame(animate)
  }
  window.addEventListener("wheel", e => {
    if (disabled() || e.ctrlKey || e.metaKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
    e.preventDefault()
    const now = performance.now()
    if (now - lastWheel > 180) delta = 0
    lastWheel = now
    if (busy || !Number.isFinite(delta)) return
    delta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
    if (Math.abs(delta) >= 18) {
      advance(Math.sign(delta))
      delta = Infinity
    }
  }, { passive: false, signal })
  window.addEventListener("touchstart", e => {
    const point = e.touches[0]
    touch = !disabled() && e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
  }, { passive: true, signal })
  window.addEventListener("touchmove", e => {
    if (!touch || e.touches.length !== 1 || disabled()) return
    const dy = touch.y - e.touches[0].clientY
    if (Math.abs(dy) <= Math.abs(touch.x - e.touches[0].clientX)) return
    if (e.cancelable) e.preventDefault()
    if (Math.abs(dy) >= 32 && Number.isFinite(touch.y)) {
      advance(Math.sign(dy))
      touch.y = Infinity
    }
  }, { passive: false, signal })
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" || e.key === "Tab" || e.key === "Home" || e.key === "End") return cancel()
    if (disabled() || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented ||
      (e.target instanceof Element && e.target.closest("input,textarea,select,button,summary,[contenteditable]"))) return
    if (!["ArrowDown","ArrowUp","PageDown","PageUp"," "].includes(e.key)) return
    e.preventDefault()
    if (!e.repeat) advance(e.key.endsWith("Up") || (e.key === " " && e.shiftKey) ? -1 : 1)
  }, { signal })
  window.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") cancel() }, { signal })
  for (const event of ["hashchange", "pagehide", "orientationchange"]) {
    window.addEventListener(event, cancel, { signal })
  }
  motion.addEventListener("change", cancel, { signal })
  return () => { controller.abort(); cancel() }
}
