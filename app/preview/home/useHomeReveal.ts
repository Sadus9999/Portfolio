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
        const { panel } = scene
        const first = panel.firstElementChild as HTMLElement
        const last = panel.lastElementChild as HTMLElement
        const size = panel.offsetHeight
        return { scene, top, height, size, travel: Math.max(0, height - size),
          before: first.offsetTop, after: size - last.offsetTop - last.offsetHeight }
      })
      // A stable viewport keeps the timeline still when mobile browser controls collapse.
      const vh = hero.offsetHeight || innerHeight
      const contactTop = contact.getBoundingClientRect().top
      contactProgress = contactTop >= vh ? 0 : Math.max(contactProgress, clamp(1 - contactTop / vh))
      contact.style.setProperty("--arrival", String(contactProgress))
      hero.style.setProperty("--departure", String(clamp(scrollY / vh)))
      let nextCentre = 0
      for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i]
        const { scene, top, height, size, travel: distance } = row
        const { track, panel } = scene
        const prev = rows[i - 1]
        const next = rows[i + 1]
        // Neighbours share the same interval between their pinned centres on the way back.
        // Clip the interval at the actual turning point, including a partial reveal.
        const end = prev ? prev.size + prev.travel / 2 : vh
        const start = height + nextCentre
        scene.peak = top >= end ? 0 : Math.min(start, Math.max(scene.peak, -top))
        const exit = clamp((scene.peak - distance) / size)
        const centre = Math.min(scene.peak, distance * (1 - exit / 2))
        nextCentre = centre
        const stickyY = Math.max(top, Math.min(0, top + distance))
        let offset = 0
        if (scene.peak > 0 && top > -scene.peak && top < end) {
          const entering = top < -centre
          const t = entering ? (scene.peak + top) / (scene.peak - centre)
            : (top + centre) / (end + centre)
          const origin = Math.max(-size, Math.min(0, distance - scene.peak))
          const y = entering ? origin * (1 - t) : (prev?.size ?? vh) * t
          // Take up unused padding between panels, keeping a clear gutter around the artwork.
          const padding = entering ? row.after + (next?.before ?? 0) : row.before + (prev?.after ?? 0)
          const tighten = Math.min(vh * .18, Math.max(0, padding - vh * .09) / 2)
          const paired = entering ? next && scene.peak >= height : prev
          offset = y - stickyY + (paired ? (entering ? 1 : -1) * tighten * Math.sin(Math.PI * t) : 0)
        }
        const shift = offset.toFixed(2) + "px"
        if (panel.style.getPropertyValue("--return-offset") !== shift) panel.style.setProperty("--return-offset", shift)

        const heading = top >= end ? 0 : Math.max(scene.heading, clamp(1 - top / (.65 * vh)))
        if (heading !== scene.heading) {
          scene.heading = heading
          track.style.setProperty("--enter", String(heading))
        }
        // Tall panels need all their content revealed before their first lines scroll away.
        const travel = size > vh + 2 ? Math.min(distance * .6, vh * .25) : distance * .62
        const p = top >= end ? 0 : Math.max(scene.progress, clamp((vh * .14 - top) / (vh * .14 + travel)))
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
