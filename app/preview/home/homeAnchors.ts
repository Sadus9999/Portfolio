import { currentVisit } from "./scrollHistory"
import { clamp } from "./sectionScroll"

export function homeAnchors(root: HTMLElement, motion: MediaQueryList, schedule: () => void) {
  const curtain = document.createElement("div")
  curtain.className = "home-anchor-fade"
  curtain.setAttribute("aria-hidden", "true")
  let frame = 0
  const visited = new WeakSet<HTMLElement>()
  const desktop = matchMedia("(min-width: 761px)")
  let replay: { track: HTMLElement; elapsed: number; instant: boolean } | null = null

  function stop() {
    cancelAnimationFrame(frame)
    curtain.remove()
    frame = 0
    replay = null
    schedule()
  }

  function go(track: HTMLElement, direct = false) {
    stop()
    const panel = track.querySelector<HTMLElement>(":scope > section")
    const pinned = track.classList.contains("home-track")
    const inset = parseFloat(getComputedStyle(track).scrollMarginTop) || 0
    const distance = pinned && panel ? track.offsetHeight - panel.offsetHeight - inset : 0
    const start = performance.now()
    const length = track.id === "portfolio" ? 3350 : track.id === "about" ? 2100 : 1750
    let entered = -1
    if (!direct) {
      curtain.style.opacity = "0"
      root.querySelector(".demigod-home")!.append(curtain)
    }

    function tick(now: number) {
      if (entered < 0) {
        if (!direct) {
          const t = clamp((now - start) / 180)
          curtain.style.opacity = String(t * t * (3 - 2 * t))
          if (t < 1) {
            frame = requestAnimationFrame(tick)
            return
          }
          const hash = "#" + track.id
          if (location.hash !== hash) history.pushState(null, "", hash)
          track.tabIndex = -1
          track.focus({ preventScroll: true })
        }
        // Move once under the fade so intervening tracks never enter the viewport.
        if (pinned) {
          const instant = desktop.matches && visited.has(track)
          replay = { track, elapsed: instant ? length : 0, instant }
          if (desktop.matches) visited.add(track)
        }
        window.scrollTo({ top: scrollY + track.getBoundingClientRect().top + distance, behavior: "instant" })
        entered = now
        // Desktop Contact already uses one-shot intersection observers.
        if (track.id === "contact" && !desktop.matches) {
          for (const animation of track.getAnimations({ subtree: true })) {
            if (animation instanceof CSSAnimation && animation.playState === "finished" &&
              ["contact-in", "contact-line", "contact-letter", "contact-draw"].includes(animation.animationName)) animation.currentTime = 0
          }
        }
      }
      const elapsed = now - entered
      if (curtain.isConnected) {
        const t = clamp(elapsed / 280)
        curtain.style.opacity = String(1 - t * t * (3 - 2 * t))
        if (t === 1) curtain.remove()
      }
      if (replay && !replay.instant) replay.elapsed = elapsed
      schedule()
      if (curtain.isConnected || (replay && replay.elapsed < length)) frame = requestAnimationFrame(tick)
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
  if (currentVisit().visit.y === undefined && !motion.matches && initial?.matches(".home-track") && root.contains(initial)) {
    // Measure after sticky panel styles have been installed on hydration.
    frame = requestAnimationFrame(() => go(initial, true))
  }

  return {
    visited,
    get replay() { return replay },
    dispose() {
      cancelAnimationFrame(frame)
      curtain.remove()
      root.removeEventListener("click", click)
      for (const name of inputs) window.removeEventListener(name, interrupt)
      window.removeEventListener("popstate", interrupt)
      motion.removeEventListener("change", interrupt)
    },
  }
}
