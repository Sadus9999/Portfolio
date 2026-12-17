"use client"

import { useEffect, useRef } from "react"

const random = (min: number, max: number) => min + Math.random() * (max - min)
const clamp = (x: number) => Math.min(1, Math.max(0, x))

// Prefer open sky over a flash hidden by artwork or directly behind the copy.
function burstPoint(scene: Element) {
  const obstacles = Array.from(scene.querySelectorAll(
    ".media-frame, .home-statement, .home-section-heading, .home-works-title span, .capabilities-content, .home-pill"
  ), node => node.getBoundingClientRect())
  const w = document.documentElement.clientWidth
  const h = innerHeight
  let best = -Infinity
  let point = { x: 0, y: 0 }
  for (let i = 0; i < 32; i++) {
    const x = random(.12, .88) * w
    const y = random(.2, .88) * h
    const clearance = Math.min(...obstacles.map(r =>
      Math.max(r.left - x, x - r.right, r.top - y, y - r.bottom)))
    const score = Math.min(70, clearance) + random(0, 30)
    if (score > best) {
      best = score
      point = { x, y }
    }
  }
  return point
}

// A short, rotated strip keeps the backing buffer independent of the full screen area.
function flight(canvas: HTMLCanvasElement, scene: Element, done: () => void) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  const { x, y } = burstPoint(scene)
  const length = Math.min(1150, innerWidth * random(.48, .79), innerHeight * 1.15)
  const angle = random(.28, .85)
  const direction = x < innerWidth * .4 ? -1 : x > innerWidth * .6 ? 1 : Math.random() < .5 ? 1 : -1
  const dpr = Math.min(devicePixelRatio, 2)
  const size = Math.min(1, .53 + innerWidth / 3000)
  const width = Math.ceil(length + 240)
  const height = 240
  const peak = length * .73
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = width + "px"
  canvas.style.height = height + "px"
  canvas.style.transformOrigin = (peak + 120) + "px 120px"
  canvas.style.transform = `translate(${x - peak - 120}px,${y - 120}px) scaleX(${direction}) rotate(${angle}rad)`
  ctx.scale(dpr, dpr)
  ctx.translate(120, 120)
  ctx.globalCompositeOperation = "lighter"
  const sparks = Array.from({ length: 14 }, () => ({
    speed: random(.18, .92), spread: random(-42, 42) * size,
    delay: random(-.06, .04), life: random(.16, .45), radius: random(.5, 1.45) * size,
  }))
  const duration = random(860, 1280)
  const start = performance.now()
  let frame = 0

  function glow(c: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, alpha: number) {
    if (alpha < .005) return
    c.save()
    c.translate(cx, cy)
    c.scale(rx, ry)
    const light = c.createRadialGradient(0,0,0,0,0,1)
    light.addColorStop(0, "#ffffff")
    light.addColorStop(.12, "#e5dcffca")
    light.addColorStop(.35, "#aa82ff68")
    light.addColorStop(1, "#652bff00")
    c.globalAlpha = clamp(alpha)
    c.fillStyle = light
    c.fillRect(-1,-1,2,2)
    c.restore()
  }

  const draw = (now: number) => {
    const t = Math.max(0, (now - start) / duration)
    ctx.clearRect(-120, -120, width, height)
    if (t >= 1.25) return done()
    const age = t - .73
    const head = length * Math.min(t, 1)
    const flash = Math.exp(-Math.pow(age / (age < 0 ? .045 : .095), 2))
    const heat = clamp(t * 5) * clamp((1 - t) * 5)
    const tail = Math.max(0, head - length * .56)
    const radius = (1.45 + 1.35 * flash) * size
    const trail = ctx.createLinearGradient(tail, 0, head || 1, 0)
    trail.addColorStop(0, "#7341ff00")
    trail.addColorStop(.54, "#986aff70")
    trail.addColorStop(.9, "#dfd7ffce")
    trail.addColorStop(1, "#fff")
    ctx.globalAlpha = heat
    ctx.fillStyle = trail
    ctx.beginPath()
    ctx.moveTo(tail, 0)
    ctx.lineTo(head, -radius)
    ctx.lineTo(head, radius)
    ctx.fill()
    ctx.globalAlpha = 1
    glow(ctx, head - length * .11, 0, length * .22, 7 * size, heat * .38)
    glow(ctx, head, 0, 28 * size, 14 * size, heat)
    glow(ctx, head, 0, 8 * size, 5 * size, heat)
    glow(ctx, peak, 0, 115 * size, 90 * size, flash * .7)
    glow(ctx, peak, 0, 110 * size, 2 * size, flash)
    glow(ctx, peak, 0, 2 * size, 30 * size, flash * .8)
    for (const spark of sparks) {
      const dt = age - spark.delay
      if (dt <= 0 || dt >= spark.life) continue
      const u = dt / spark.life
      const sx = peak + length * (spark.delay + dt * spark.speed * (1 - .38 * u))
      const sy = spark.spread * u + 8 * u * u
      glow(ctx, sx, sy, 10 * spark.radius, 2 * spark.radius, (1 - u) * .95)
      glow(ctx, sx, sy, 3 * spark.radius, 1.5 * spark.radius, 1 - u)
    }
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}

export default function Meteors() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const tracks = Array.from(canvas.closest("main")!.querySelectorAll(".home-track"))
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    let timer = 0
    let cancel: (() => void) | undefined
    let observer: IntersectionObserver
    const visible = new Set<Element>()

    function stop() {
      clearTimeout(timer)
      timer = 0
      cancel?.()
      cancel = undefined
      canvas.hidden = true
    }
    function schedule(first = true) {
      if (reduced.matches || document.hidden || !visible.size) return stop()
      if (timer || cancel) return
      timer = window.setTimeout(() => {
        timer = 0
        const scene = Array.from(visible).find(track => {
          const box = track.getBoundingClientRect()
          return box.top < innerHeight / 2 && box.bottom >= innerHeight / 2
        })
        if (!scene) return schedule()
        canvas.hidden = false
        cancel = flight(canvas, scene, () => {
          stop()
          schedule(false)
        })
      }, first ? random(1300, 3200) : random(5500, 12500))
    }
    const refresh = () => schedule()
    function observe() {
      observer?.disconnect()
      visible.clear()
      const inset = Math.floor(innerHeight * .42)
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        schedule()
      }, { rootMargin: `-${inset}px 0px` })
      tracks.forEach(track => observer.observe(track))
    }
    observe()
    window.addEventListener("resize", observe)
    document.addEventListener("visibilitychange", refresh)
    reduced.addEventListener("change", refresh)
    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener("resize", observe)
      document.removeEventListener("visibilitychange", refresh)
      reduced.removeEventListener("change", refresh)
    }
  }, [])

  return <div aria-hidden="true" style={{ position: "fixed", inset: 0, overflow: "clip", pointerEvents: "none" }}>
    <canvas hidden ref={ref} style={{ position: "absolute", top: 0, left: 0 }} />
  </div>
}
