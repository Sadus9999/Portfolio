import { clamp } from "./sectionScroll"

export function homeAnchors(root: HTMLElement, motion: MediaQueryList, schedule: () => void) {
  let frame = 0
  let replay: { track: HTMLElement; elapsed: number } | null = null

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    replay = null
    schedule()
  }

  function go(track: HTMLElement, direct = false) {
    stop()
    const panel = track.querySelector<HTMLElement>(":scope > section")
    const pinned = track.classList.contains("home-track")
    const distance = pinned && panel ? track.offsetHeight - panel.offsetHeight : 0
    const from = scrollY
    const to = Math.min(document.documentElement.scrollHeight - innerHeight,
      from + track.getBoundingClientRect().top + distance)
    const duration = direct || Math.abs(to - from) < 2 ? 0
      : Math.min(1550, 480 + 275 * Math.sqrt(Math.abs(to - from) / innerHeight))
    const start = performance.now()
    const length = track.id === "portfolio" ? 3350 : track.id === "about" ? 2100 : 1750
    let entered = -1
    let arrived = false
    if (pinned) replay = { track, elapsed: 0 }

    function tick(now: number) {
      const t = duration ? clamp((now - start) / duration) : 1
      const y = from + (to - from) * t * t * (3 - 2 * t)
      if (!arrived) window.scrollTo({ top: y, behavior: "instant" })
      arrived = t === 1
      // Begin the same forward timeline as the target enters from either edge.
      if (entered < 0 && Math.abs(y - to) <= innerHeight * .42 + (from < to ? distance : 0)) {
        entered = now
        if (track.id === "contact") {
          for (const animation of track.getAnimations({ subtree: true })) {
            if (animation instanceof CSSAnimation && animation.playState === "finished" &&
              ["contact-in", "contact-line", "contact-letter", "contact-draw"].includes(animation.animationName)) animation.currentTime = 0
          }
        }
      }
      if (replay && entered >= 0) replay.elapsed = now - entered
      schedule()
      if (t < 1 || (replay && replay.elapsed < length)) frame = requestAnimationFrame(tick)
      else stop()
    }
    frame = requestAnimationFrame(tick)
  }

  function click(event: MouseEvent) {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link || motion.matches) return
    const track = document.getElementById(link.hash.slice(1))
    if (!track || !root.contains(track) || !track.matches(".home-track, #contact, #top")) return
    event.preventDefault()
    if (location.hash !== link.hash) history.pushState(null, "", link.hash)
    track.tabIndex = -1
    track.focus({ preventScroll: true })
    go(track)
  }

  function interrupt() {
    if (frame) stop()
  }
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"]
  for (const name of inputs) window.addEventListener(name, interrupt, { passive: true })
  window.addEventListener("popstate", interrupt)
  motion.addEventListener("change", interrupt)
  root.addEventListener("click", click)
  const initial = document.getElementById(location.hash.slice(1))
  if (!motion.matches && initial?.matches(".home-track") && root.contains(initial)) {
    // Measure after sticky panel styles have been installed on hydration.
    frame = requestAnimationFrame(() => go(initial, true))
  }

  return {
    get replay() { return replay },
    dispose() {
      cancelAnimationFrame(frame)
      root.removeEventListener("click", click)
      for (const name of inputs) window.removeEventListener(name, interrupt)
      window.removeEventListener("popstate", interrupt)
      motion.removeEventListener("change", interrupt)
    },
  }
}
