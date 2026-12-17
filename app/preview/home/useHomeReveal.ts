"use client"

import { useEffect, type RefObject } from "react"
import { clamp, portfolio, stack } from "./sectionScroll"
import { createTyping } from "./typing"

export type RevealOptions = {
  from: "left" | "right" | "top" | "bottom"
  order: number
}

export function useHomeReveal(container: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = container.current
    if (!root || !enabled) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const portrait = matchMedia("(max-width: 760px) and (orientation: portrait)")
    const typing = createTyping()
    const scenes = Array.from(root.querySelectorAll<HTMLElement>(".home-track"), track => {
      const panel = track.querySelector<HTMLElement>("section")!
      const cards = Array.from(panel.querySelectorAll<HTMLElement>("[data-reveal=frame]"))
      const button = panel.querySelector<HTMLElement>(".works-cta")
      const services = panel.classList.contains("home-services")
      const writers = Array.from(panel.querySelectorAll<HTMLElement>(".home-statement, .capabilities-grid > div"), typing.writer)
      function render(p: number) {
        if (button) portfolio(cards, button, p, portrait.matches)
        else if (cards.length) stack(cards, p, services)
        const lead = writers.length > 1 ? .36 : 1
        writers.forEach((write, i) => write(i === 0 ? clamp(p / lead)
          : clamp((p - lead) / (1 - lead) * (writers.length - 1) - i + 1)))
      }
      return { track, panel, render, progress: -1, peak: 0, heading: -1 }
    })
    const hero = root.querySelector<HTMLElement>(".home-hero")!
    const contact = root.querySelector<HTMLElement>(".home-ending")!
    let contactProgress = 0
    let request = 0
    function draw() {
      request = 0
      if (motion.matches) return
      const rows = scenes.map(scene => {
        const { top, height } = scene.track.getBoundingClientRect()
        return { scene, top, height, size: scene.panel.offsetHeight }
      })
      // A stable viewport keeps the timeline still when mobile browser controls collapse.
      const vh = hero.offsetHeight || innerHeight
      const contactTop = contact.getBoundingClientRect().top
      contactProgress = contactTop >= vh ? 0 : Math.max(contactProgress, clamp(1 - contactTop / vh))
      contact.style.setProperty("--arrival", String(contactProgress))
      hero.style.setProperty("--departure", String(clamp(scrollY / vh)))
      for (const { scene, top, height, size } of rows) {
        const { track, panel } = scene
        const distance = Math.max(0, height - size)
        // Remember the furthest reveal until the section leaves below the viewport.
        // On return distribute the remaining travel over the whole panel instead of pinning again.
        if (top >= vh) scene.peak = 0
        else scene.peak = Math.min(height, Math.max(scene.peak, -top))
        const origin = Math.min(0, distance - scene.peak)
        const stickyY = Math.max(top, Math.min(0, top + distance))
        const returnY = origin + (vh - origin) * clamp((top + scene.peak) / (vh + scene.peak))
        const offset = scene.peak > 0 && top > -height && top < vh ? returnY - stickyY : 0
        const shift = offset.toFixed(2) + "px"
        if (panel.style.getPropertyValue("--return-offset") !== shift) panel.style.setProperty("--return-offset", shift)

        const heading = top >= vh ? 0 : Math.max(scene.heading, clamp(1 - top / (.65 * vh)))
        if (heading !== scene.heading) {
          scene.heading = heading
          track.style.setProperty("--enter", String(heading))
        }
        // Tall panels need all their content revealed before their first lines scroll away.
        const travel = size > vh + 2 ? Math.min(distance * .6, vh * .25) : distance * .62
        const p = top >= vh ? 0 : Math.max(scene.progress, clamp((vh * .14 - top) / (vh * .14 + travel)))
        if (scene.progress !== p) {
          scene.progress = p
          scene.render(p)
        }
      }
    }
    function schedule() {
      if (!request && !motion.matches) request = requestAnimationFrame(draw)
    }
    function configure() {
      root?.toggleAttribute("data-home-motion", !motion.matches)
      for (const scene of scenes) {
        scene.progress = -1
        scene.peak = 0
        scene.heading = -1
        if (motion.matches) scene.render(1)
      }
      draw()
    }
    const observer = new ResizeObserver(schedule)
    for (const { track } of scenes) observer.observe(track)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    motion.addEventListener("change", configure)
    portrait.addEventListener("change", configure)
    configure()
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      motion.removeEventListener("change", configure)
      portrait.removeEventListener("change", configure)
      typing.dispose()
      root.removeAttribute("data-home-motion")
      for (const scene of scenes) scene.render(1)
    }
  }, [container, enabled])
}
