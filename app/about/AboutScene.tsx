"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { revealAbout } from "./revealAbout"
import { connectScene } from "./flight"

export default function AboutScene({ studies = false, portfolio = false }: { studies?: boolean, portfolio?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => revealAbout(ref.current!.closest("main")!), [])
  useEffect(() => {
    const canvas = ref.current!
    let dispose: (() => void) | undefined
    const fallback = () => {
      delete canvas.dataset.ready
      canvas.dataset.failed = ""
    }
    const start = () => {
      const factory = window.DemigodHero
      if (!factory || dispose) return
      try {
        dispose = connectScene(canvas).dispose
        if (!dispose) fallback()
      } catch (error) {
        fallback()
        console.warn("About WebGL unavailable", error)
      }
    }
    const src = "/home/demigod-hero-renderer.js"
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    const script = existing ?? document.createElement("script")
    if (window.DemigodHero) start()
    else {
      script.addEventListener("load", start)
      script.addEventListener("error", fallback)
      if (!existing) {
        script.src = src
        document.head.appendChild(script)
      }
    }
    return () => {
      script.removeEventListener("load", start)
      script.removeEventListener("error", fallback)
      dispose?.()
    }
  }, [])
  return <div className="bio-flight" data-planet={portfolio ? "wetlands" : studies ? "desert" : undefined} ref={ref} aria-hidden="true" />
}
