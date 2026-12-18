"use client"

import { useId, useRef, useState, type ReactNode } from "react"

export default function MobileRail({ children, labels }: { children: ReactNode; labels: string[] }) {
  const id = useId()
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  function select(index: number) {
    const list = rail.current!
    const cards = list.querySelectorAll<HTMLElement>(".media-frame")
    if (!cards[index]) return
    list.scrollTo({
      left: cards[index].offsetLeft - cards[0].offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  return <>
    {labels.length > 1 && <div className="rail-dots">
      {labels.map((label, index) => (
        <button key={index} type="button" aria-label={label} aria-controls={id}
          aria-current={index === active} onClick={() => select(index)} />
      ))}
    </div>}
    <div ref={rail} id={id} className="mobile-rail" onScroll={event => {
      const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget
      const range = scrollWidth - clientWidth
      if (range > 0) setActive(Math.round(Math.min(1, Math.max(0, scrollLeft / range)) * (labels.length - 1)))
    }}>{children}</div>
  </>
}
