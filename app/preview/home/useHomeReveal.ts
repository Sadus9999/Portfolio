"use client"

import { useLayoutEffect, type RefObject } from "react"
import { clamp, portfolio, stack } from "./sectionScroll"
import { homeAnchors } from "./homeAnchors"
import { createTyping } from "./typing"

export type RevealOptions = {
  from: "left" | "right" | "top" | "bottom"
  order: number
}

export function useHomeReveal(container: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useLayoutEffect(() => {
    const root = container.current
    if (!root || !enabled) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const mobile = matchMedia("(max-width: 760px)")
    const typing = createTyping()
    const scenes = Array.from(root.querySelectorAll<HTMLElement>(".home-track"), track => {
      const panel = track.querySelector<HTMLElement>("section")!
      const cards = Array.from(panel.querySelectorAll<HTMLElement>("[data-reveal=frame]"))
      const button = panel.querySelector<HTMLElement>(".works-cta")
      const services = panel.classList.contains("home-services")
      const writers = Array.from(panel.querySelectorAll<HTMLElement>(".home-statement, .capabilities-grid > div"), typing.writer)
      const intro = button ? Array.from(panel.querySelectorAll<HTMLElement>(".home-section-heading, .home-works-title span")) : []
      function layoutTitle() {
        if (!button || mobile.matches) return
        const grid = button.parentElement!
        const large = Math.min(grid.offsetWidth * .085, grid.offsetHeight * .2)
        // Each word starts centred on its own line and ends at its natural inline baseline.
        intro.forEach((item, i) => {
          const parent = item.offsetParent as HTMLElement
          const x = item.offsetLeft + (parent === panel ? 0 : parent.offsetLeft)
          const y = item.offsetTop + (parent === panel ? 0 : parent.offsetTop)
          const dx = grid.offsetLeft + grid.offsetWidth / 2 - x - item.offsetWidth / 2
          const dy = grid.offsetTop + grid.offsetHeight / 2 + [-1.22, -.26, .55][i] * large - y - item.offsetHeight / 2
          item.style.setProperty("--dx", dx + "px")
          item.style.setProperty("--dy", dy + "px")
          item.style.setProperty("--zoom", String(i ? large / item.offsetHeight - 1 : .55))
        })
      }
      function render(p: number) {
        if (button) {
          const dock = clamp((p - .10) / .14)
          track.style.setProperty("--open", String(1 - dock * dock * (3 - 2 * dock)))
          // Start the first card a quarter into the title move. Keep later beats unchanged.
          const first = 1 / (Math.min(3, cards.length) + Math.max(1, cards.length - 2) * 1.25)
          const firstEnd = .26 + .74 * first
          const gallery = p < firstEnd ? first * clamp((p - .135) / (firstEnd - .135)) : (p - .26) / .74
          portfolio(cards, button, gallery)
        } else if (cards.length) stack(cards, p, services)
      }
      // Filter only the board animation. The document always follows native input.
      let visual = 0
      let target = 0
      let previous = 0
      let frame = 0
      function advance(now: number) {
        const dt = Math.max(0, now - previous)
        previous = now
        visual += (target - visual) * (1 - Math.exp(-dt / 48))
        if (target - visual < .0002) visual = target
        render(visual)
        frame = visual === target ? 0 : requestAnimationFrame(advance)
      }
      function update(p: number, immediate = false) {
        target = p
        if (!button || immediate || p <= visual || p - visual > .35) {
          cancelAnimationFrame(frame)
          frame = 0
          visual = p
          render(p)
        } else if (!frame) {
          previous = performance.now()
          frame = requestAnimationFrame(advance)
        }
      }
      const type = typing.sequence(writers)
      // Observe individual rows so long sections don't finish animating below the fold.
      const items = panel.querySelectorAll<HTMLElement>(
        ".home-section-heading h2, .home-divider, .home-heading-row > a, .home-statement, " +
        ".home-works-title span, .rail-dots, .media-frame, .home-pill"
      )
      let activeEntries = false
      let nextEntry = 0
      const entries = new IntersectionObserver(changes => {
        const now = performance.now()
        for (const change of changes) {
          const item = change.target as HTMLElement
          if (!change.isIntersecting || item.dataset.mobileEntry !== "waiting") continue
          entries.unobserve(item)
          const delay = Math.max(0, nextEntry - now)
          item.style.setProperty("--entry-delay", delay + "ms")
          item.dataset.mobileEntry = "entering"
          nextEntry = now + delay + 130
        }
      }, { rootMargin: "0px 0px -24px" })
      function prepareEntries(active: boolean) {
        if (!active && !activeEntries) return
        activeEntries = active
        entries.disconnect()
        nextEntry = 0
        for (const item of items) {
          item.style.removeProperty("--entry-delay")
          if (active) {
            item.dataset.mobileEntry = "waiting"
            entries.observe(item)
          } else delete item.dataset.mobileEntry
        }
      }
      return { track, panel, prepareEntries, update, works: !!button, cards: cards.length, type, layoutTitle, progress: -1, peak: 0, heading: -1 }
    })
    const hero = root.querySelector<HTMLElement>(".home-hero")!
    const planet = hero.querySelector<HTMLElement>(".dg-hero-host")!
    const contact = root.querySelector<HTMLElement>(".home-ending")!
    const contactHeading = contact.querySelector<HTMLElement>(".home-section-heading h2")!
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
      const contactInset = contactHeading.getBoundingClientRect().top - contactTop
      hero.style.setProperty("--departure", String(clamp(scrollY / vh)))
      if (mobile.matches) {
        // Cards scroll horizontally in their own rails. The page stays in normal flow.
        for (const { scene, top, height } of rows) {
          const replay = anchors.replay
          if (replay?.track === scene.track && replay.elapsed === 0) {
            scene.prepareEntries(true)
            scene.type("reset")
          } else if (top + height < 0) {
            scene.prepareEntries(false)
            scene.type("finish")
          } else if (top < innerHeight - 24) {
            scene.type("play")
          }
        }
        const about = rows[0]
        const y = Math.min(0, about.top + about.height - vh)
        const light = clamp(1 + y / (vh * .65))
        planet.style.setProperty("--planet-hold", (light ? Math.max(0, -about.top) : 0) + "px")
        planet.style.setProperty("--planet-y", Math.max(-vh, y) + "px")
        planet.style.setProperty("--planet-light", String(light * light * (3 - 2 * light)))
        return
      }
      // Share the excess whitespace between outgoing and incoming panels.
      // The Portfolio intro is centred much lower than its final section label.
      const joins = rows.map(({ scene, top, before }, i) => {
        if (!i || (!scene.cards && !scene.works) || top <= 0 || top >= vh || scene.peak > 0) return 0
        const inset = scene.works ? Math.max(before, vh * .36) : before
        const excess = rows[i - 1].after + inset - vh * .1
        return Math.max(0, Math.min(vh * .46, excess)) * Math.sin(Math.PI * top / vh)
      })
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
        const replay = anchors.replay
        const elapsed = replay?.track === track ? replay.elapsed : null
        if (elapsed !== null || (replay && top >= vh - 1)) scene.peak = 0
        scene.peak = top >= end ? 0 : Math.min(start, Math.max(scene.peak, -top))
        const exit = clamp((scene.peak - distance) / size)
        const centre = Math.min(scene.peak, next ? distance * (1 - exit / 2) : distance)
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
          // Ease out of the pinned state on small direction changes from a trackpad.
          if (scene.peak <= distance && top < 0) {
            const ramp = Math.min(52, scene.peak)
            const f = clamp((scene.peak + top) / ramp)
            offset *= f * (2 - f)
          }
        }
        offset += (joins[i + 1] ?? 0) * .38 - joins[i] * .62
        const fade = next && (next.scene.cards || next.scene.works) && !next.scene.peak
          ? clamp((next.top / vh - .24) / .58) : 1
        const opacity = fade * fade * (3 - 2 * fade)
        const visibility = String(opacity)
        if (panel.style.getPropertyValue("--outgoing") !== visibility) panel.style.setProperty("--outgoing", visibility)
        if (track.id === "about") {
          // The renderer reads the host rect. Hold its camera at one Hero height,
          // then move the fixed canvas with About, including the return path.
          const exitY = Math.min(0, stickyY + offset)
          const light = clamp(1 + exitY / (vh * .65))
          const alpha = Math.min(opacity, light * light * (3 - 2 * light))
          // Release the host once hidden so its IntersectionObserver pauses WebGL.
          const hold = alpha > 0 ? Math.max(0, -top) : 0
          planet.style.setProperty("--planet-hold", hold + "px")
          planet.style.setProperty("--planet-y", Math.max(-vh, exitY) + "px")
          planet.style.setProperty("--planet-light", String(alpha))
        }
        // Contact is in normal flow. Keep it and Experience moving together on both passes.
        if (!next && top <= -distance) {
          const gap = Math.max(0, row.after + contactInset - vh * .1)
          offset = Math.max(0, Math.min(gap, (size - contactTop) * .85, contactTop * 1.6))
        }
        if (elapsed !== null) scene.type(elapsed === 0 ? "reset" : "play")
        else scene.type(top >= end ? "reset" : top <= -distance ? "finish" : top <= vh * .32 ? "play" : "wait")
        const shift = offset.toFixed(2) + "px"
        if (panel.style.getPropertyValue("--return-offset") !== shift) panel.style.setProperty("--return-offset", shift)

        const arriving = scene.cards > 0 || scene.works
        const entry = arriving ? clamp((.86 - top / vh) / .62) : clamp(1 - top / (.65 * vh))
        const heading = elapsed !== null ? clamp(elapsed / 520) : top >= end ? 0 : Math.max(scene.heading, entry)
        if (heading !== scene.heading) {
          scene.heading = heading
          track.style.setProperty("--enter", String(heading))
        }
        // Tall panels need all their content revealed before their first lines scroll away.
        const travel = scene.works ? distance * .76 : size > vh + 2 ? Math.min(distance * .6, vh * .25) : distance * .62
        let progress = clamp((vh * .14 - top) / (vh * .14 + travel))
        if (scene.cards && !scene.works) {
          const firstEnd = (vh * .14 + travel) / scene.cards - vh * .14
          if (-top < firstEnd) progress = clamp((vh * .49 - top) / (vh * .49 + firstEnd)) / scene.cards
        }
        const p = elapsed !== null ? clamp((elapsed - 300) / (scene.works ? 3000 : 1400))
          : top >= end ? 0 : Math.max(scene.progress, progress)
        if (scene.progress !== p) {
          scene.update(p, elapsed !== null || scene.progress < 0 || top <= -distance)
          scene.progress = p
        }
      }
    }
    function schedule() {
      if (!request && !motion.matches) request = requestAnimationFrame(draw)
    }
    function configure() {
      root?.toggleAttribute("data-home-motion", !motion.matches)
      for (const scene of scenes) {
        scene.prepareEntries(mobile.matches && !motion.matches)
        scene.progress = -1
        scene.peak = 0
        scene.heading = -1
        scene.type(motion.matches ? "finish" : "reset")
        if (motion.matches || mobile.matches) scene.update(1, true)
        else scene.layoutTitle()
      }
      draw()
    }
    const anchors = homeAnchors(root, motion, schedule)
    const observer = new ResizeObserver(() => {
      if (!motion.matches) for (const scene of scenes) scene.layoutTitle()
      schedule()
    })
    for (const { track } of scenes) observer.observe(track)
    for (const word of root.querySelectorAll(".home-works-title span")) observer.observe(word)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    motion.addEventListener("change", configure)
    mobile.addEventListener("change", configure)
    configure()
    return () => {
      cancelAnimationFrame(request)
      anchors.dispose()
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      motion.removeEventListener("change", configure)
      mobile.removeEventListener("change", configure)
      for (const scene of scenes) {
        scene.prepareEntries(false)
        scene.type("finish")
      }
      typing.dispose()
      root.removeAttribute("data-home-motion")
      for (const scene of scenes) scene.update(1, true)
    }
  }, [container, enabled])
}
