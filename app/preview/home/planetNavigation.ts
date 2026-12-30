import { currentScene } from "../../about/flight"

export let freshDestination: string | undefined
let cancelFlight: (() => void) | undefined
const routes = new Set(["/preview/home", "/about", "/case-studies", "/portfolio"])

// Capture the old camera before Next detaches the outgoing route.
export function flyThroughHistory(from: string, url: URL) {
  cancelFlight?.()
  if ((!routes.has(from) && !document.querySelector(".study-detail")) || !routes.has(url.pathname)) return
  const scene = currentScene()
  if (!scene?.ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  fly(scene, url)
}

export function navigatePlanets(event: MouseEvent, push: (url: string) => void) {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target instanceof Element && event.target.closest("a")
  if (!link || link.target || link.origin !== location.origin || link.pathname === location.pathname) return
  if (!routes.has(link.pathname)) return
  // The article's return button restores the list position via StudyShell.
  if (link.matches(".study-detail > .bio-body .home-pill[href='/case-studies']")) return
  const scene = currentScene()
  if (!scene?.ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  event.preventDefault()
  if (scene.flying || cancelFlight) return
  fly(scene, new URL(link.href), push)
}

function fly(scene: NonNullable<ReturnType<typeof currentScene>>, link: URL, push?: (url:string) => void) {
  const article = !!document.querySelector(".study-detail")
  const returningToList = article && link.pathname === "/case-studies"
  const toSubpage = link.pathname !== "/preview/home"
  const origin = scene.host
  const destination = link.pathname + link.hash
  const outgoing: Animation[] = []
  const fadeUI = (enter: boolean) => {
    const layers = document.querySelectorAll(".demigod-home > :is(.home-header,.bio-body,.home-track,.home-ending),.study-index > .bio-body,.hero-content,.dg-rocks")
    for (const layer of layers) {
      const opacity = Number(getComputedStyle(layer).opacity)
      const animation = layer.animate({opacity:enter ? [0,opacity] : [opacity,0]}, {
        duration:enter ? 300 : 160, easing:"ease-out", fill:enter ? "none" : "forwards"
      })
      if (!enter) outgoing.push(animation)
    }
  }
  if (push && !article) fadeUI(false)
  // Back can mount the destination immediately, underneath the fading canvas.
  if (article && !push) document.documentElement.dataset.studyDeparture = ""
  const depart = () => {
    const start = scene.begin(article)
    if (article) {
      // Fade the article into the bare desert planet before swapping routes.
      outgoing.push(scene.canvas.animate([{opacity:0},{opacity:1}], {duration:360, easing:"ease-in-out"}))
    }
    return start
  }
  let frame = 0
  const abort = () => finish(true)
  cancelFlight = abort
  if (push) window.addEventListener("popstate",abort,true)
  const finish = (aborted = false) => {
    window.removeEventListener("popstate",abort,true)
    delete document.documentElement.dataset.studyDeparture
    outgoing.forEach(animation => animation.cancel())
    freshDestination = undefined
    cancelFlight = undefined
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    if (start) scene.finish()
    if (!aborted) fadeUI(true)
    window.dispatchEvent(new Event("demigod:arrived"))
  }
  const timeout = window.setTimeout(() => {
    finish()
    if (push && location.pathname !== link.pathname) location.assign(destination)
  },12000)
  let start = !push || article ? depart() : undefined
  let requested = !push
  const clicked = performance.now()
  let previous = 0, elapsed = 0
  const tick = (now:number) => {
    frame = requestAnimationFrame(tick)
    if (!requested) {
      if (now-clicked < (article ? 360 : 160)) return
      requested = true
      start ??= depart()
      freshDestination = link.pathname
      push?.(destination)
      return
    }
    if (!start) return
    if (!previous) {
      if (location.pathname !== link.pathname || !scene.ready || (returningToList ? origin?.closest("[hidden]") : scene.host === origin) ||
          !document.querySelector(toSubpage ? ".bio-flight" : ".dg-scene[data-renderer]")) return
      // History has its own saved scroll target, already behind the canvas.
      if (push) {
        window.scrollTo({top:0,behavior:"instant"})
        document.getElementById(link.hash.slice(1))?.scrollIntoView({behavior:"instant"})
      }
      if (returningToList) scene.measure()
      previous = now
      return
    }
    elapsed += Math.min(34,now-previous)
    previous = now
    const t = Math.min(1,elapsed/(returningToList ? 400 : 1750))
    scene.move(start,t*t*(3-2*t))
    if (t === 1) finish()
  }
  frame = requestAnimationFrame(tick)
}
