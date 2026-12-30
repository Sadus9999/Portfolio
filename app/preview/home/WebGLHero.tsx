"use client"

import { connectHome } from "../../about/flight"
import { useContext, useEffect, useRef } from "react"
import { FinishIntro, hasSeenIntro, rememberIntro } from "./HomeExperience"

type HeroInstance = {
  ready: Promise<unknown>
  destroy: () => void
  skip: () => void
}
type HeroAPI = {
  makeGalaxy: (gl: WebGLRenderingContext, compile: (type: number, source: string) => WebGLShader, portrait: boolean) => { render(width: number, height: number, time: number): void, dispose(): void }
  stormShader: string
  makeVoyage: import("../../about/flight").VoyageFactory
  mount: (element: HTMLElement, options: {
    connect: typeof connectHome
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
  const finish = useContext(FinishIntro)
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let instance: HeroInstance | undefined
    const element = host.current
    if (!element) return

    let script: HTMLScriptElement | undefined
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let pending = introEnabled && !hasSeenIntro() && !window.scrollY && !location.hash && !motion.matches
    const content = element.closest(".home-content")
    const recovered = () => content && getComputedStyle(content).visibility === "visible"
    if (recovered()) pending = false
    let timeout = 0
    const release = (played: boolean) => {
      pending = false
      stopListening()
      finish(played)
    }
    const ready = () => {
      if (element.querySelector(".dg-scene:not(.dg-no-gl)")) rememberIntro()
      release(true)
    }
    const onScroll = () => {
      if (window.scrollY > 0) skip()
    }
    const skip = () => {
      if (!pending) return
      instance?.skip()
      release(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") skip()
    }
    const stopListening = () => {
      window.clearTimeout(timeout)
      element.removeEventListener("demigod:ready", ready)
      motion.removeEventListener("change", skip)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("keydown", onKey)
    }
    const onError = () => {
      if (cancelled) return
      skip()
      document.querySelector(".dg-intro")?.remove()
      script?.remove()
      console.error("DEMIGOD renderer failed to load")
    }
    const mount = () => {
      if (cancelled || instance) return
      if (!window.DemigodHero) return onError()
      if (window.scrollY || location.hash || recovered()) skip()
      try {
        instance = window.DemigodHero.mount(element, {
          skipIntro: !pending,
          connect: connectHome,
          motionBlur: true,
          introFull: true,
          motion: true,
        })
        void instance.ready.catch(onError)
      } catch {
        onError()
      }
    }

    if (pending) {
      // Listen before the renderer downloads. A late script must never cover a visible page.
      timeout = window.setTimeout(skip, 15000)
      window.addEventListener("scroll", onScroll, { passive: true })
      window.addEventListener("keydown", onKey)
      motion.addEventListener("change", skip)
      element.addEventListener("demigod:ready", ready, { once: true })
    } else finish(false)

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
      script?.removeEventListener("load", mount)
      script?.removeEventListener("error", onError)
      instance?.destroy()
    }
  }, [introEnabled, finish])

  return <div ref={host} className="dg-hero-host" aria-hidden="true" />
}
