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
      const steps = works ? cards.length + 1 : Math.max(0, cards.length - 1)
      track.style.setProperty("--steps", String(steps))
      return { track, panel, works, cards, steps, step: -1, active: false }
    })
    let request = 0
    function measure() {
      const height = parseFloat(getComputedStyle(scenes[1].panel).minHeight) || innerHeight
      return scenes.map(scene => {
        const { top, height: total } = scene.track.getBoundingClientRect()
        const distance = scene.steps ? total - scene.panel.offsetHeight : 0
        return { scene, top, height, distance, total }
      })
    }
    function stops() {
      const max = document.documentElement.scrollHeight - innerHeight
      const points: number[] = []
      for (const { scene, top, height, distance, total } of measure()) {
        const start = scrollY + top
        for (let i = 0; i <= scene.steps; i++) points.push(start + distance * i / (scene.steps || 1))
        // Preserve a reading stop for oversized CMS content and short landscape displays.
        let y = start + distance
        const end = start + total - height
        while (end - y > 8) {
          y = Math.min(end, y + height * .74)
          points.push(y)
        }
      }
      return points.map(y => Math.min(max, Math.max(0, Math.round(y))))
    }
    function draw() {
      request = 0
      if (motion.matches) return
      for (const { scene, top, height, distance, total } of measure()) {
        const { track, panel, steps, works, cards } = scene
        const active = top < height * .61 && top + total > height * .39
        const step = distance > 0 ? Math.max(0, Math.min(steps, Math.floor(-top / distance * steps + .74))) : 0
        if (scene.step !== step) {
          scene.step = step
          if (steps || cards.length) showCards(panel, step, cards, works)
        }
        if (scene.active !== active) {
          scene.active = active
          track.toggleAttribute("data-current", active)
          if (active) {
            const text = panel.querySelector<HTMLElement>(".home-statement")
            if (text) typing.play(text, 1950, 260)
            panel.querySelectorAll<HTMLElement>(".capabilities-grid > div").forEach((col, i) =>
              typing.play(col, 960, 1940 + i * 230))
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
      root?.toggleAttribute("data-home-motion", !motion.matches)
      typing.finish()
      for (const scene of scenes) {
        scene.step = -1
        scene.active = false
        scene.track.removeAttribute("data-current")
        for (const item of scene.panel.querySelectorAll<HTMLElement>("[inert]")) item.inert = false
      }
      draw()
    }
    const stop = sectionScroll(stops, motion)
    const observer = new ResizeObserver(schedule)
    for (const { track } of scenes) observer.observe(track)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    motion.addEventListener("change", configure)
    configure()
    // Hydration adds the sticky scroll distances above deep links.
    const anchor = scenes.find(({ track }) => track.id && "#" + track.id === location.hash)
    if (anchor && !motion.matches) anchor.track.scrollIntoView({ behavior: "instant" })
    return () => {
      stop()
      cancelAnimationFrame(request)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      motion.removeEventListener("change", configure)
      typing.dispose()
      root.removeAttribute("data-home-motion")
      for (const { track } of scenes) {
        track.removeAttribute("data-current")
        for (const item of track.querySelectorAll<HTMLElement>("[inert]")) item.inert = false
      }
    }
  }, [container, enabled])
}
