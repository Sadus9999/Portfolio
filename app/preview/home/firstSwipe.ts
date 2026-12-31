// Only Home has a sequence of full-screen scenes. Leave article reading native.
export function guideFirstSwipes(root: HTMLElement) {
  const mobile = matchMedia("(max-width:760px) and (prefers-reduced-motion:no-preference)")
  const sections = Array.from(root.querySelectorAll<HTMLElement>(".home-track, .home-ending"))
  const key = "demigod:home-sections:v1"
  let seen = new Set<number>()
  try { seen = new Set(JSON.parse(localStorage.getItem(key) || "[]")) } catch {}
  if (sections.every((_,i) => seen.has(i))) return
  let frame = 0, target = 0, startX = 0, startY = 0, last = 0, time = 0, speed = 0
  let started = 0
  let tracking = false, dragging = false
  const stop = () => {
    cancelAnimationFrame(frame)
    tracking = dragging = false
  }
  const position = (section: HTMLElement) =>
    Math.min(document.documentElement.scrollHeight - innerHeight,
      scrollY + section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop))
  function remember() {
    if (seen.size === sections.length) return
    if (!mobile.matches) return
    sections.forEach((section, i) => {
      if (seen.has(i) || section.closest("[hidden]")) return
      const rect = section.getBoundingClientRect()
      if (position(section) <= scrollY + 2 && rect.bottom > 0) {
        seen.add(i)
        try { localStorage.setItem(key, JSON.stringify([...seen])) } catch {}
      }
    })
  }
  function begin(e: TouchEvent) {
    stop()
    if (!mobile.matches || e.touches.length !== 1 ||
        (e.target as Element).closest("dialog,details,input,textarea,[data-lenis-prevent]")) return
    const next = sections.find(section => position(section) > scrollY + 2)
    if (!next || seen.has(sections.indexOf(next))) return
    target = position(next)
    startX = e.touches[0].clientX
    startY = last = e.touches[0].clientY
    started = time = e.timeStamp
    speed = 0
    tracking = true
  }
  function move(e: TouchEvent) {
    if (!tracking) return
    if (!e.cancelable || e.touches.length !== 1) return stop()
    const {clientX, clientY} = e.touches[0]
    const dy = last - clientY
    if (!dragging && (dy <= 0 || Math.abs(clientX - startX) >= dy)) return stop()
    e.preventDefault()
    dragging = true
    speed = dy / Math.max(8, e.timeStamp - time)
    last = clientY
    time = e.timeStamp
    window.scrollTo(0, Math.min(target, scrollY + dy))
  }
  function end(e: TouchEvent) {
    if (!dragging) return
    stop()
    const from = scrollY
    const travel = startY - last
    const average = travel / Math.max(16, time - started)
    const released = e.timeStamp - time < 190
    const velocity = released ? Math.max(speed, average) : 0
    const longSwipe = travel > innerHeight * .42 && time - started < 900
    const flick = released && speed >= 0 && travel > 38 && (velocity > .55 || longSwipe)
    const distance = Math.min(target - from, flick ? Infinity : velocity * 220)
    if (distance < 2) return
    const duration = Math.min(1450, 360 + distance * .9)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      window.scrollTo(0, from + distance * t * t * (3 - 2 * t))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }
  root.addEventListener("touchstart", begin, {passive:true})
  root.addEventListener("touchmove", move, {passive:false})
  root.addEventListener("touchend", end)
  root.addEventListener("touchcancel", stop)
  window.addEventListener("scroll", remember, {passive:true})
  window.addEventListener("popstate", stop)
  mobile.addEventListener("change", stop)
  return () => {
    stop()
    root.removeEventListener("touchstart", begin)
    root.removeEventListener("touchmove", move)
    root.removeEventListener("touchend", end)
    root.removeEventListener("touchcancel", stop)
    window.removeEventListener("scroll", remember)
    window.removeEventListener("popstate", stop)
    mobile.removeEventListener("change", stop)
  }
}
