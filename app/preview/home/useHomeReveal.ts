"use client"

import { sectionScroll } from "./sectionScroll"
import { useEffect } from "react"
import type { RefObject } from "react"

export type RevealOptions = {
  from: "left" | "right" | "top" | "bottom"
  order: number
}

function smooth(value: number) {
  const x = Math.min(1, Math.max(0, value))
  return x * x * (3 - 2 * x)
}

export function useHomeReveal(container: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = container.current
    if (!root || !enabled) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scenes = Array.from(root.querySelectorAll<HTMLElement>(
      ".demigod-home > :is(.home-hero, .home-section, .home-ending)"
    ), section => {
      const hero = section.classList.contains("home-hero")
      const ending = section.classList.contains("home-ending")
      const elements = ending ? [section] : Array.from(
        section.querySelectorAll<HTMLElement>(hero ? ".hero-content" : "[data-reveal]")
      )
      return {
        section, hero, ending,
        items: elements.map(element => ({
          element,
          delay: Math.min(3, Number(element.dataset.revealOrder) || 0) * .04,
          direction: element.dataset.revealFrom,
          depth: hero ? .30 : element.matches("h2, .home-divider") ? .32 :
            element.dataset.reveal === "frame" ? .08 + .075 * (Number(element.dataset.revealOrder) || 0) : .15,
          frame: element.dataset.reveal === "frame",
          previous: NaN,
          previousTravel: NaN,
        })),
      }
    })
    const firstSection = root.querySelector<HTMLElement>(".home-about")
    if (!firstSection) return
    const viewport = firstSection
    const stopScroll = sectionScroll(scenes.map(scene => scene.section), viewport, motion)
    let request = 0

    function draw() {
      request = 0
      if (motion.matches) return
      // Read layout before writing styles. The CSS minimum uses svh, independent of mobile toolbars.
      const bounds = scenes.map(scene => scene.section.getBoundingClientRect())
      const height = parseFloat(getComputedStyle(viewport).minHeight) || window.innerHeight
      const updates = []
      for (const [index, scene] of scenes.entries()) {
        const { top, bottom } = bounds[index]
        const exit = scene.ending ? 0 : smooth((.74 - bottom / height) / (scene.hero ? .31 : .38))
        for (const item of scene.items) {
          const { element, frame, delay } = item
          let enter = scene.hero ? 1 : smooth((.74 - top / height - delay) / .40)
          // Cards below the first screen of a tall grid enter as their own row arrives.
          if (frame && enter > 0 && exit < 1) {
            let y = top
            for (let node: HTMLElement | null = element; node && node !== scene.section; node = node.offsetParent as HTMLElement | null) {
              y += node.offsetTop
            }
            enter = Math.min(enter, smooth((1 - y / height - delay) / .26))
          }
          // Negative progress is entry, zero is the reading position, positive is exit.
          const progress = Math.round((exit + enter - 1) * 1000) / 1000
          // Hold the outgoing heading while the next layer moves into view.
          const travel = Math.round(1000 * item.depth * Math.min(.72, Math.max(0, 1 - bottom / height))) / 1000
          if (progress === item.previous && travel === item.previousTravel) continue
          item.previousTravel = travel
          item.previous = progress
          updates.push({ item, progress, travel })
        }
      }
      for (const { item: { element, direction }, progress, travel } of updates) {
        const amount = Math.abs(progress)
        const side = direction === "left" ? -1 : direction === "right" ? 1 : 0
        // Offset some of the native scroll travel to keep the handoff near the center.
        const shift = direction === "bottom" ? 4 : direction === "top" ? 16 : 10
        element.style.setProperty("--reveal", String(1 - amount))
        element.style.setProperty("--shift-x", (side * Math.max(0, -progress) * 4) + "vw")
        element.style.setProperty("--shift-y", (travel * 100 + shift * Math.min(0, progress)) + "svh")
        element.toggleAttribute("data-hidden-by-scroll", amount === 1)
      }
    }

    function schedule() {
      if (!request && !motion.matches) request = requestAnimationFrame(draw)
    }
    function configure() {
      root?.toggleAttribute("data-home-motion", !motion.matches)
      schedule()
    }
    const observer = new ResizeObserver(schedule)
    for (const { section } of scenes) observer.observe(section)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    motion.addEventListener("change", configure)
    configure()
    return () => {
      stopScroll()
      cancelAnimationFrame(request)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      motion.removeEventListener("change", configure)
      root.removeAttribute("data-home-motion")
      for (const { items } of scenes) for (const { element } of items) {
        element.removeAttribute("data-hidden-by-scroll")
        for (const name of ["--reveal", "--shift-x", "--shift-y"]) element.style.removeProperty(name)
      }
    }
  }, [container, enabled])
}
