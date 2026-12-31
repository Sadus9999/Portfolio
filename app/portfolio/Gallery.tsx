"use client"

import { currentVisit } from "../preview/home/scrollHistory"
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"
import type { GalleryItem } from "@/lib/r2"
import { ButtonLabel } from "../preview/home/LinkText"
import MediaCard from "../preview/home/MediaCard"

export default function Gallery({projects, pl}: {pl:boolean, projects: GalleryItem[]}) {
  const labels = new Map([["Project management","Zarządzanie projektami"],["Branding","Identyfikacja wizualna"],["Concept Art (No Ai)","Grafika koncepcyjna (bez AI)"]])
  const rail = useRef<HTMLDivElement>(null)
  const [selected, setFilters] = useState<string[] | null>(null)
  const filters = selected ?? []
  const slider = useRef<HTMLInputElement>(null)
  const tags = [...new Map(projects.flatMap(item => item.categories)
    .map(tag => [tag.trim().toLowerCase(), tag.trim()] as const)).values()].filter(Boolean)
  const works = projects.filter(item => filters.every(filter =>
    item.categories.some(tag => tag.trim().toLowerCase() === filter.toLowerCase())))

  const filterRow = useRef<HTMLDivElement>(null)
  function toggle(tag: string) {
    setFilters(previous => {
      const current = previous ?? []
      if (!tag) return []
      return current.includes(tag) ? current.filter(value => value !== tag) : [...current, tag]
    })
  }

  useLayoutEffect(() => {
    const {visit} = currentVisit()
    setFilters(visit.filters ?? [])
  }, [])

  useLayoutEffect(() => {
    const {visit} = currentVisit()
    if (!selected) return
    filterRow.current?.scrollTo({left:0, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})
    if (selected !== visit.filters) visit.left = 0
    visit.filters = selected
    if (!rail.current || !slider.current) return
    const node = rail.current
    const bar = slider.current!
    const gallery = node.parentElement!
    node.scrollTo({left:visit.left ?? 0, behavior:"instant"})
    const update = () => {
      const max = node.scrollWidth - node.clientWidth
      const x = Math.max(0, Math.min(max, node.scrollLeft))
      visit.left = x
      bar.max = String(max)
      bar.value = String(x)
      bar.disabled = max <= 1
      bar.style.setProperty("--thumb", (100 * node.clientWidth / node.scrollWidth) + "%")
      const buttons = gallery.querySelectorAll<HTMLButtonElement>(".folio-arrow")
      buttons[0].disabled = x < 1
      buttons[1].disabled = max - x < 1
    }
    const resize = new ResizeObserver(update)
    resize.observe(node)
    node.addEventListener("scroll",update)
    update()
    return () => {
      resize.disconnect()
      node.removeEventListener("scroll",update)
    }
  }, [selected])

  function move(direction: number) {
    const node = rail.current!
    const cards = node.querySelectorAll<HTMLElement>(".media-card")
    if (cards.length < 2) return
    const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left
    const amount = Math.max(1, Math.round(node.clientWidth / step) - 1)
    const target = (Math.round(node.scrollLeft / step) + amount * direction) * step
    const left = Math.max(0, Math.min(node.scrollWidth - node.clientWidth, target))
    node.scrollTo({left, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})
  }

  return <>
    <div ref={filterRow} className="folio-filters study-reveal" role="group" aria-label={pl ? "Filtruj prace" : "Filter projects"}>
      {["", ...tags].map(tag => <button key={tag} type="button" className="home-pill" aria-pressed={tag ? filters.includes(tag) : filters.length === 0}
        style={{"--selected-order": -filters.indexOf(tag)} as CSSProperties} onClick={() => toggle(tag)}>{tag ? (pl ? labels.get(tag) ?? tag : tag) : (pl ? "Wszystkie" : "All")}</button>)}
    </div>
    {works.length === 0 ? <div key="empty" className="folio-empty bio-card media-frame">
      <h2 role="status">{pl ? "Brak prac pasujących do tych filtrów" : "Nothing matches these filters :("}</h2>
      <img src="/home/gallery-empty-state.png" width="2256" height="1086" alt="" />
      <button type="button" className="home-pill home-grid-cta" onClick={() => toggle("")}><ButtonLabel>{pl ? "Wyczyść filtry" : "Reset filters"}</ButtonLabel></button>

    </div> : <div className="folio-gallery study-reveal" role="region" aria-label="Portfolio carousel">
      <div className="folio-rail" ref={rail} onKeyDown={event => {
        if ((event.target as Element).closest("dialog")) return
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault()
          move(event.key === "ArrowRight" ? 1 : -1)
        }
      }}>
        {works.map(item => <MediaCard key={item.id} variant="portfolio" href={item.full}
          title={item.title || item.client} description={item.client}
          video={item.mediaType === "video"} image={item.thumbnail || item.full} />)}
      </div>
      <button className="folio-arrow media-frame bio-card" aria-label={pl ? "Poprzednie prace" : "Previous projects"} onClick={() => move(-1)}><ChevronLeftIcon width={33} /></button>
      <button className="folio-arrow media-frame bio-card" aria-label={pl ? "Następne prace" : "Next projects"} onClick={() => move(1)}><ChevronRightIcon width={33} /></button>
      <input ref={slider} type="range" className="folio-scroll" min="0" defaultValue="0"
        aria-label={pl ? "Przewiń projekty" : "Scroll projects"} onInput={event => {
          rail.current!.scrollTo({left:event.currentTarget.valueAsNumber, behavior:"instant"})
        }} />
    </div>}
  </>
}
