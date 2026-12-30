"use client"

import { useEffect, useRef } from "react"

export default function FooterGalaxy() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let galaxy: ReturnType<NonNullable<Window["DemigodHero"]>["makeGalaxy"]> | undefined
    let visible = false, frame = 0, last = 0
    function draw(now: number) {
      frame = 0
      if (!galaxy || document.hidden) return
      if (!last || now - last >= 1000 / 30) {
        galaxy.render(canvas.width, canvas.height, motion.matches ? 0 : now / 1000)
        last = now
        canvas.dataset.ready = ""
      }
      if (visible && !motion.matches) frame = requestAnimationFrame(draw)
    }
    function refresh() {
      cancelAnimationFrame(frame)
      last = 0
      if (visible) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    }, { rootMargin: "100px" })
    observer.observe(canvas)
    const resize = new ResizeObserver(size)
    function size() {
      if (!galaxy) return
      const ratio = Math.min(1.5, devicePixelRatio, Math.sqrt(1800000 / Math.max(1, canvas.clientWidth * canvas.clientHeight)))
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      canvas.getContext("webgl")?.viewport(0, 0, canvas.width, canvas.height)
      refresh()
    }
    function prepare() {
      if (!window.DemigodHero || galaxy) return
      const gl = canvas.getContext("webgl", { alpha: false, depth: false })
      if (!gl) return
      try {
        galaxy = window.DemigodHero.makeGalaxy(gl, (type, source) => {
          const shader = gl.createShader(type)!
          gl.shaderSource(shader, source)
          gl.compileShader(shader)
          return shader
        }, canvas.clientWidth <= 760)
        size()
        resize.observe(canvas)
        // Warm the particle buffer once, even when the footer is off screen.
        if (!visible) draw(performance.now())
      } catch (error) {
        console.warn("Footer galaxy unavailable", error)
      }
    }
    const src = "/home/demigod-hero-renderer.js"
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    const script = existing ?? document.createElement("script")
    function load() {
      if (window.DemigodHero) return prepare()
      script.addEventListener("load", prepare)
      if (!existing) {
        script.src = src
        document.head.appendChild(script)
      }
    }
    const idle = window.requestIdleCallback?.(load, {timeout: 1800})
    if (idle === undefined) load()
    motion.addEventListener("change", refresh)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle)
      script.removeEventListener("load", prepare)
      motion.removeEventListener("change", refresh)
      document.removeEventListener("visibilitychange", refresh)
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      galaxy?.dispose()
    }
  }, [])
  return <canvas className="bio-flight" ref={ref} aria-hidden="true" />
}
