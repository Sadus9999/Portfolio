"use client"

import { useEffect, type PointerEvent } from "react"
import { useRouter } from "next/navigation"
import { navigatePlanets } from "./planetNavigation"

function illuminate(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const mark = event.currentTarget
  const rect = mark.getBoundingClientRect()
  mark.style.setProperty("--light-x", event.clientX - rect.left + "px")
  mark.style.setProperty("--light-y", event.clientY - rect.top + "px")
}

export default function HomeLogo({ href }: { href: string }) {
  const router = useRouter()
  useEffect(() => {
    const fly = (event: MouseEvent) => navigatePlanets(event, url => router.push(url, {scroll:false}))
    document.addEventListener("click", fly, true)
    return () => document.removeEventListener("click", fly, true)
  }, [router])
  return (
    <a className="home-logo" href={href} aria-label="DEMIGOD homepage"
      onPointerEnter={illuminate} onPointerMove={illuminate}>
      <svg viewBox="0 0 174 26" aria-hidden="true"><use href="#contact-mark" /></svg>
      <svg viewBox="0 0 174 26" aria-hidden="true" className="home-logo-light"><use href="#contact-mark" /></svg>
    </a>
  )
}
