// Forward gestures advance one chapter or one card. Reverse input is always native.
export function sectionScroll(next: () => number | null, reverse: () => void, motion: MediaQueryList) {
  let frame = 0, lockUntil = 0, lastWheel = -Infinity, delta = 0
  let touch: { x: number; y: number; used: boolean } | null = null
  const controller = new AbortController()
  const { signal } = controller
  const disabled = () => motion.matches || (window.visualViewport?.scale ?? 1) !== 1 ||
    !!document.querySelector(".home-mobile-nav[open], dialog[open]")

  function cancel() {
    cancelAnimationFrame(frame)
    frame = lockUntil = delta = 0
  }
  function back() {
    cancel()
    reverse()
  }
  function advance() {
    const start = performance.now()
    if (frame || start < lockUntil) return
    const y = window.scrollY
    const target = next()
    if (target === null) {
      lockUntil = start + 850
      return
    }
    const distance = target - y
    if (distance <= 1) return
    const duration = 1080 + Math.min(280, distance / innerHeight * 280)
    function animate(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration))
      const eased = t ** 3 * (10 + t * (6 * t - 15))
      window.scrollTo({ top: y + distance * eased, behavior: "instant" })
      frame = t < 1 ? requestAnimationFrame(animate) : 0
    }
    frame = requestAnimationFrame(animate)
  }
  window.addEventListener("wheel", e => {
    if (disabled() || e.ctrlKey || e.metaKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
    if (e.deltaY < 0) return back()
    e.preventDefault()
    const now = performance.now()
    if (now - lastWheel > 180) delta = 0
    lastWheel = now
    if (!Number.isFinite(delta)) return
    delta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
    if (delta >= 18) {
      advance()
      delta = Infinity
    }
  }, { passive: false, signal })
  window.addEventListener("touchstart", e => {
    const point = e.touches[0]
    touch = !disabled() && e.touches.length === 1 ? { x: point.clientX, y: point.clientY, used: false } : null
  }, { passive: true, signal })
  window.addEventListener("touchmove", e => {
    if (!touch || e.touches.length !== 1 || disabled()) return
    const dy = touch.y - e.touches[0].clientY
    if (Math.abs(dy) <= Math.abs(touch.x - e.touches[0].clientX)) return
    if (dy < 0) {
      touch = null
      return back()
    }
    if (e.cancelable) e.preventDefault()
    if (dy >= 32 && !touch.used) {
      touch.used = true
      advance()
    }
  }, { passive: false, signal })
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" || e.key === "Tab" || e.key === "End") return cancel()
    if (disabled() || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented ||
      (e.target instanceof Element && e.target.closest("input,textarea,select,button,summary,[contenteditable]"))) return
    if (["Home","PageUp","ArrowUp"].includes(e.key) || (e.key === " " && e.shiftKey)) return back()
    if (!["ArrowDown","PageDown"," "].includes(e.key)) return
    e.preventDefault()
    if (!e.repeat) advance()
  }, { signal })
  window.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") cancel() }, { signal })
  for (const event of ["hashchange", "pagehide", "orientationchange"]) {
    window.addEventListener(event, cancel, { signal })
  }
  motion.addEventListener("change", cancel, { signal })
  return () => { controller.abort(); cancel() }
}
