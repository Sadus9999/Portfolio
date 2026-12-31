"use client"

import { useEffect, useRef, useState } from "react"

export default function Contents({ pl, sections }: { pl:boolean, sections: { id: string, title: string }[] }) {
  const [follow, setFollow] = useState(true)
  const [active, setActive] = useState("")
  const [visible, setVisible] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const swipeEnd = useRef(-Infinity)
  const dragStart = useRef<number | null>(null)
  const nav = useRef<HTMLElement>(null)

  useEffect(() => {
    const headings = sections.map(({ id }) => document.getElementById(id))
    const header = document.querySelector(".home-header")
    const article = document.querySelector(".study-copy")!
    const cover = document.querySelector(".study-cover")!
    const compact = matchMedia("(max-width: 1100px)")
    let frame = 0
    const update = () => {
      frame = 0
      const threshold = (header?.clientHeight ?? 0) + 60
      const bounds = article.getBoundingClientRect()
      const start = cover.getBoundingClientRect().bottom - (header?.clientHeight ?? 0)
      const remaining = bounds.bottom - innerHeight
      const show = compact.matches && start <= 0 && remaining > -48
      setVisible(show)
      if (!show) setOpen(false)
      const progress = Math.max(0, Math.min(1, -start / Math.max(1, remaining - start)))
      sheet.current?.style.setProperty("--read", String(progress))
      let current = ""
      for (const heading of headings) {
        if (!heading || heading.getBoundingClientRect().top > threshold) break
        current = heading.id
      }
      setActive(current)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new ResizeObserver(schedule)
    observer.observe(article)
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [sections])

  useEffect(() => {
    const panel = nav.current
    const link = panel?.querySelector<HTMLElement>("[aria-current]")
    if (!follow || !panel || !link || panel.scrollHeight <= panel.clientHeight) return
    const offset = link.getBoundingClientRect().top - panel.getBoundingClientRect().top
    if (offset < 48 || offset + link.offsetHeight > panel.clientHeight) panel.scrollTop += offset - 54
  }, [active, follow])

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!sheet.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      trigger.current?.focus({ preventScroll: true })
    }
    const list = sheet.current!.querySelector("nav")!
    const link = list.querySelector<HTMLElement>("[aria-current]")
    list.scrollTop = link ? link.offsetTop - (list.clientHeight - link.offsetHeight) / 2 : 0
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [open])

  const index = sections.findIndex(section => section.id === active)
  const label = index < 0 ? (pl ? "Spis treści" : "Contents") : String(index + 1).padStart(2, "0") + ". " + sections[index].title
  const links = sections.map(({ id, title }) =>
    <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined}>{title}</a>
  )

  return <>
    <nav ref={nav} className="study-toc" data-follow={follow} aria-label={pl ? "Spis treści" : "Table of contents"}>
    <div>{pl ? "Spis treści" : "Contents"}
      <label><input type="checkbox" checked={follow} onChange={event => setFollow(event.target.checked)} />{pl ? "Śledź" : "Follow"}</label>
    </div>
      {links}
    </nav>
    <div ref={sheet} className="toc-dock bio-card media-frame" data-visible={visible} data-open={open}>
      <button ref={trigger} className="toc-trigger" aria-expanded={open} aria-controls="article-links"
        aria-label={(pl ? "Spis treści — " : "Table of contents — ") + label}
        onClick={event => {
          if (!event.detail || event.timeStamp - swipeEnd.current > 100) setOpen(value => !value)
        }}
        onPointerDown={event => {
          if (!open || innerWidth > 600) return
          dragStart.current = event.clientY
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerUp={event => {
          if (dragStart.current !== null && event.clientY - dragStart.current > 55) {
            setOpen(false)
            // A captured swipe can also dispatch a click on the trigger.
            swipeEnd.current = event.timeStamp
          }
          dragStart.current = null
        }}
        onPointerCancel={() => { dragStart.current = null }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13"/>
        </svg>
        <span>{label}</span>
        <i aria-hidden="true" />
      </button>
      <div className="toc-fold" inert={!open}>
        <nav id="article-links" data-lenis-prevent className="study-toc" aria-label="Article sections"
          onClick={event => { if ((event.target as Element).closest("a")) setOpen(false) }}>
          {links}
        </nav>
      </div>
    </div>
  </>
}
