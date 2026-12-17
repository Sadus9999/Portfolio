"use client"

import type { PointerEvent } from "react"

function illuminate(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const mark = event.currentTarget
  const rect = mark.getBoundingClientRect()
  mark.style.setProperty("--light-x", event.clientX - rect.left + "px")
  mark.style.setProperty("--light-y", event.clientY - rect.top + "px")
}

export default function HomeLogo() {
  return (
    <a className="home-logo" href="#top" aria-label="DEMIGOD homepage"
      onPointerEnter={illuminate} onPointerMove={illuminate}>
      <svg viewBox="0 0 174 26" aria-hidden="true"><use href="#contact-mark" /></svg>
      <svg viewBox="0 0 174 26" aria-hidden="true" className="home-logo-light"><use href="#contact-mark" /></svg>
    </a>
  )
}
