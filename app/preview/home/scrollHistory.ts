import { useLayoutEffect } from "react"
import { flyThroughHistory, freshDestination } from "./planetNavigation"
import { usePathname } from "next/navigation"

type Visit = { y?: number, filters?: string[], left?: number, study?: {filter:string, page:number} }
const visits = new Map<string, Visit>()

export function currentVisit() {
  const nav = (window as Window & {navigation?: {currentEntry?: {key:string}}}).navigation
  let key = nav?.currentEntry?.key || history.state?.demigodVisit
  if (!key) {
    key = crypto.randomUUID()
    history.replaceState({...history.state, demigodVisit:key}, "")
  }
  const id = "demigod:visit:" + key
  let visit = visits.get(id)
  if (!visit) {
    visit = {}
    try { Object.assign(visit, JSON.parse(sessionStorage.getItem(id) || "{}")) } catch {}
    visits.set(id, visit)
  }
  return {id, visit}
}

export function useScrollHistory() {
  const path = usePathname()
  useLayoutEffect(() => {
    const original = history.scrollRestoration
    history.scrollRestoration = "manual"
    let entry = currentVisit()
    let frame = 0
    let restoring = false
    const save = () => {
      try { sessionStorage.setItem(entry.id, JSON.stringify(entry.visit)) } catch {}
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      restoring = false
    }
    const restore = () => {
      stop()
      const y = entry.visit.y
      if (y === undefined) return
      restoring = true
      const start = performance.now()
      const apply = () => {
        if (scrollY !== y) window.scrollTo({top:y, behavior:"instant"})
        const elapsed = performance.now() - start
        if (elapsed < 250 || (Math.abs(scrollY-y) > 1 && elapsed < 2500)) {
          frame = requestAnimationFrame(apply)
        } else restoring = false
      }
      apply()
    }
    const record = () => {
      if (restoring || location.pathname !== path) return
      const next = currentVisit()
      if (entry.id !== next.id) {
        save()
        entry = next
      }
      entry.visit.y = scrollY
    }
    const leave = () => {
      record()
      save()
    }
    const navigation = (window as Window & {navigation?: EventTarget}).navigation
    const traverse = (event: Event) => {
      const nav = event as Event & {navigationType:string, destination:{url:string, sameDocument:boolean}}
      if (nav.navigationType !== "traverse" || !nav.destination.sameDocument) return
      const url = new URL(nav.destination.url)
      if (url.pathname !== path) flyThroughHistory(path, url)
    }
    navigation?.addEventListener("navigate", traverse)
    const pop = () => {
      save()
      stop()
      if (location.pathname === path) {
        entry = currentVisit()
        restore()
      } else if (!navigation) flyThroughHistory(path, new URL(location.href))
    }
    // A shorter page can clamp the outgoing scroll before its scene mounts.
    if (freshDestination === path) {
      entry.visit.y = 0
      window.scrollTo({top:0, behavior:"instant"})
    } else restore()
    const inputs = ["wheel","touchstart","pointerdown","keydown"]
    inputs.forEach(type => window.addEventListener(type, stop, true))
    window.addEventListener("scroll",record)
    window.addEventListener("click",leave,true)
    window.addEventListener("pagehide",leave)
    window.addEventListener("popstate",pop,true)
    return () => {
      stop()
      save()
      navigation?.removeEventListener("navigate", traverse)
      history.scrollRestoration = original
      inputs.forEach(type => window.removeEventListener(type, stop, true))
      window.removeEventListener("scroll",record)
      window.removeEventListener("click",leave,true)
      window.removeEventListener("pagehide",leave)
      window.removeEventListener("popstate",pop,true)
    }
  }, [path])
}
