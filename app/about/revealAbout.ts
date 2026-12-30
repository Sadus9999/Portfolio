import { createTyping } from "../preview/home/typing"
import { currentScene } from "./flight"

export function revealAbout(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  if (reduced.matches || !window.IntersectionObserver) return
  if (root.querySelector('.study-index[data-return="true"]')) return
  const body = root.querySelector<HTMLElement>(".bio-body")!
  const statement = body.querySelector<HTMLElement>(".home-statement")!
  const typing = createTyping()
  const write = typing.sequence(statement ? [typing.writer(statement)] : [])
  const items = body.querySelectorAll<HTMLElement>(
    ".study-reveal, .bio-crumb, .bio-title > *, .bio-profile, .bio-profile > div > :not(img), " +
    ".home-section-heading, .bio-history > p, .bio-tool, .bio-history article"
  )
  let typingTimer = 0
  const observer = new IntersectionObserver(entries => {
    let cardIndex = 0
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const item = entry.target as HTMLElement
      observer.unobserve(item)
      if (item.matches("article")) item.style.setProperty("--delay", (cardIndex++ * 130) + "ms")
      item.dataset.bioEntry = "visible"
      if (item === statement) typingTimer = window.setTimeout(() => write("play"), 420)
    }
  }, {rootMargin:"0px 0px -24px"})
  function start() {
    items.forEach(item => observer.observe(item))
  }
  function stop() {
    window.removeEventListener("demigod:arrived", start)
    reduced.removeEventListener("change", stop)
    window.clearTimeout(typingTimer)
    observer.disconnect()
    write("finish")
    typing.dispose()
    items.forEach(item => {
      delete item.dataset.bioEntry
      item.style.removeProperty("--delay")
    })
  }
  items.forEach(item => { item.dataset.bioEntry = "waiting" })
  write("reset")
  // The new route mounts behind the camera during the flight.
  if (currentScene()?.flying) window.addEventListener("demigod:arrived", start, {once:true})
  else start()
  reduced.addEventListener("change", stop)
  return stop
}
