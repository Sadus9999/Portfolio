"use client"

import { useScrollHistory } from "./scrollHistory"
import Lenis from "lenis"
import { useEffect } from "react"

export default function SmoothScroll() {
  useScrollHistory()
  useEffect(() => {
    const desktop = matchMedia("(min-width: 761px) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    let scroll: Lenis | undefined
    const configure = () => {
      scroll?.destroy()
      scroll = desktop.matches ? new Lenis({
        autoRaf: true,
        lerp: 0.125,
        smoothWheel: true,
        syncTouch: false,
        prevent: node => node.tagName === "DIALOG",
      }) : undefined
    }
    // Let anchors, the route camera and keyboard input take over immediately.
    const interrupt = () => scroll?.reset()
    configure()
    desktop.addEventListener("change", configure)
    window.addEventListener("pointerdown", interrupt, true)
    window.addEventListener("keydown", interrupt, true)
    window.addEventListener("popstate", interrupt)
    return () => {
      desktop.removeEventListener("change", configure)
      window.removeEventListener("pointerdown", interrupt, true)
      window.removeEventListener("keydown", interrupt, true)
      window.removeEventListener("popstate", interrupt)
      scroll?.destroy()
    }
  }, [])
  return null
}
