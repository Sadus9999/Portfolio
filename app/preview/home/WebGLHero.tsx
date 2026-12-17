"use client"

import { useEffect, useRef } from "react"
import { hasSeenIntro, rememberIntro } from "./HomeExperience"

type HeroInstance = {
  ready: Promise<unknown>
  destroy: () => void
  skip: () => void
}
type HeroAPI = {
  mount: (element: HTMLElement, options: {
    motionBlur: boolean
    introFull: boolean
    motion: boolean
    skipIntro?: boolean
  }) => HeroInstance
}

declare global {
  interface Window { DemigodHero?: HeroAPI }
}

const RENDERER_URL = "/home/demigod-hero-renderer.js"

export default function WebGLHero({ introEnabled }: { introEnabled: boolean }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let instance: HeroInstance | undefined
    const element = host.current
    if (!element) return

    let script: HTMLScriptElement | undefined
    const skip = () => instance?.skip()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") skip()
    }
    const stopListening = () => {
      window.removeEventListener("scroll", skip)
      window.removeEventListener("keydown", onKey)
    }
    const onError = () => {
      script?.remove()
      console.error("DEMIGOD renderer failed to load")
    }
    const mount = () => {
      if (cancelled || instance || !window.DemigodHero) return
      const skipIntro = !introEnabled || hasSeenIntro() || window.scrollY > 0 ||
        !!location.hash || window.matchMedia("(prefers-reduced-motion: reduce)").matches
      instance = window.DemigodHero.mount(element, {
        skipIntro,
        motionBlur: true, // Full intro's shutter-style optical blur
        introFull: true,  // Full geometry / intro quality
        motion: true,     // Continuous planet + natural lightning flashes
      })
      if (!skipIntro) {
        rememberIntro()
        window.addEventListener("scroll", skip, { once: true })
        window.addEventListener("keydown", onKey)
        element.addEventListener("demigod:ready", stopListening, { once: true })
      }
    }

    if (window.DemigodHero) mount()
    else {
      const existing = document.querySelector<HTMLScriptElement>(
        `script[src="${RENDERER_URL}"]`
      )
      script = existing ?? document.createElement("script")
      script.addEventListener("load", mount)
      script.addEventListener("error", onError)
      if (!existing) {
        script.src = RENDERER_URL
        script.async = true
        document.head.appendChild(script)
      }
    }
    return () => {
      cancelled = true
      stopListening()
      element.removeEventListener("demigod:ready", stopListening)
      script?.removeEventListener("load", mount)
      script?.removeEventListener("error", onError)
      instance?.destroy()
    }
  }, [introEnabled])

  return <div ref={host} className="dg-hero-host" aria-hidden="true" />
}
