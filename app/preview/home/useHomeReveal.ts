"use client"

import { useEffect, type RefObject } from "react"
import { sectionScroll } from "./sectionScroll"
import { createTyping } from "./typing"

export type RevealOptions = {
  from: "left" | "right" | "top" | "bottom"
  order: number
}

function showCards(panel: HTMLElement, step: number, cards: HTMLElement[], works: boolean) {
  const count = Math.min(cards.length, works ? step : step + 1)
  const final = works && step > cards.length
  const services = panel.classList.contains("home-services")
  panel.toggleAttribute("data-gallery", works && step > 0)
  panel.toggleAttribute("data-complete", final)
  const cta = panel.querySelector<HTMLElement>(".works-cta")
  if (cta) cta.inert = !final
  cards.forEach((card, i) => {
    const age = count - i - 1
    const visible = age >= 0
    const side = age % 2 ? -1 : 1
    card.inert = !visible
    card.toggleAttribute("data-shown", visible)
    card.toggleAttribute("data-front", age === 0)
    card.style.zIndex = String(i + 1)
    // Coordinates are relative to the card, so the composition scales with the viewport.
    const x = services ? (i - (count - 1) / 2) * 105 : age > 0 ? side * (works ? 74 : 85) : 0
    const y = works && age > 0 && count >= 4 ? (age > 2 ? 23 : -23) : 0
    const scale = services || age <= 0 ? 1 : works ? .41 : .57
    card.style.setProperty("--x", x + "%")
    card.style.setProperty("--y", y + "%")
    card.style.setProperty("--size", String(scale))
    card.style.setProperty("--age", String(Math.max(0, age)))
  })
}

export function useHomeReveal(container: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = container.current
    if (!root || !enabled) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const typing = createTyping()
    const scenes = Array.from(root.querySelectorAll<HTMLElement>(".demigod-home > :is(section,.home-track,.home-ending)"), track => {
      const panel = track.querySelector<HTMLElement>(":scope > .home-section") ?? track
      const works = panel.classList.contains("home-works")
      const cards = Array.from(panel.querySelectorAll<HTMLElement>("[data-reveal=frame]"))
      const capabilities = panel.classList.contains("home-capabilities")
      // One extra stop on the finished mosaic. The third gesture leaves Experience.
      const steps = works ? cards.length + 2 : capabilities ? 2 : Math.max(0, cards.length - 1)
      return { track, panel, works, cards, steps, step: 0, active: false }
    })
    let request = 0
    let previousY = window.scrollY
    let returning = false

    function measure() {
      const height = parseFloat(getComputedStyle(scenes[1].panel).minHeight) || innerHeight
      return scenes.map(scene => {
        const { top, height: total } = scene.track.getBoundingClientRect()
        return { scene, top, height, total }
      })
    }
    function setStep(scene: typeof scenes[number], step: number) {
      scene.step = step
      if (scene.works || scene.cards.length) showCards(scene.panel, step, scene.cards, scene.works)
    }
    function reverse() {
      if (motion.matches || returning) return
      returning = true
      root?.setAttribute("data-returning", "")
      typing.finish()
      for (const scene of scenes) {
        if (scene.track.getBoundingClientRect().top < innerHeight) setStep(scene, scene.steps)
      }
    }
    function next() {
      // Card steps never add invisible spacer heights to the document.
      const max = document.documentElement.scrollHeight - innerHeight
      const rows = measure()
      for (const { scene, top, height, total } of rows) {
        if (top > 3) return Math.min(max, Math.round(scrollY + top))
        if (top + total < height - 3) continue
        if (scene.step < scene.steps) {
          setStep(scene, scene.step + 1)
          return null
        }
        const remaining = top + total - height
        if (remaining > 8) return Math.min(max, scrollY + Math.min(remaining, height * .74))
      }
      return max
    }
    function draw() {
      request = 0
      if (motion.matches) return
      const y = window.scrollY
      if (y < previousY - .5) reverse()
      if (y > previousY + .5 && returning) {
        returning = false
        root?.removeAttribute("data-returning")
      }
      previousY = y
      for (const { scene, top, height, total } of measure()) {
        const { track, panel } = scene
        const active = top < height * .61 && top + total > height * .39
        if (scene.active !== active) {
          scene.active = active
          track.toggleAttribute("data-current", active)
          if (active && !returning) {
            setStep(scene, 0)
            const text = panel.querySelector<HTMLElement>(".home-statement")
            if (text) typing.play(text, 1950, 260)
            panel.querySelectorAll<HTMLElement>(".capabilities-grid > div").forEach((col, i) =>
              typing.play(col, 860, 2310 + i * 960))
          }
        }
        const exit = Math.min(1, Math.max(0, 1 - (top + total) / height))
        const enter = Math.min(1, Math.max(0, top / height))
        const fade = Math.max(0, 1 - Math.max(exit * 1.95, enter * 1.62))
        track.style.setProperty("--scene-alpha", fade.toFixed(3))
        track.style.setProperty("--drift", ((exit - enter) * 23).toFixed(2) + "svh")
      }
    }
    function schedule() {
      if (!request && !motion.matches) request = requestAnimationFrame(draw)
    }
    function configure() {
      returning = false
      root?.removeAttribute("data-returning")
      root?.toggleAttribute("data-home-motion", !motion.matches)
      typing.finish()
      for (const scene of scenes) {
        scene.active = false
        scene.track.removeAttribute("data-current")
        if (motion.matches) {
          for (const item of scene.panel.querySelectorAll<HTMLElement>("[inert]")) item.inert = false
        } else setStep(scene, 0)
      }
      // Switching from the stacked SSR layout can move an anchor upward on mobile.
      // Establish the initial position before treating any movement as a reverse gesture.
      previousY = window.scrollY
      draw()
    }
    const stop = sectionScroll(next, reverse, motion)
    const observer = new ResizeObserver(schedule)
    for (const { track } of scenes) observer.observe(track)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    motion.addEventListener("change", configure)
    configure()
    // Re-align deep links after the motion layout is enabled.
    const anchor = scenes.find(({ track }) => track.id && "#" + track.id === location.hash)
    if (anchor && !motion.matches) {
      anchor.track.scrollIntoView({ behavior: "instant" })
      previousY = window.scrollY
      draw()
    }
    return () => {
      stop()
      cancelAnimationFrame(request)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      motion.removeEventListener("change", configure)
      typing.dispose()
      root.removeAttribute("data-home-motion")
      root.removeAttribute("data-returning")
      for (const { track } of scenes) {
        track.removeAttribute("data-current")
        for (const item of track.querySelectorAll<HTMLElement>("[inert]")) item.inert = false
      }
    }
  }, [container, enabled])
}
