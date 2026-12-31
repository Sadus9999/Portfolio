"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ClipboardDocumentIcon, CheckIcon } from "@heroicons/react/24/outline"

type Props = {
  pl: boolean
  email: string
  eyebrow: string
  outline: ReactNode
  heading: ReactNode
  children: ReactNode
}

export default function ContactScene({ pl, email, eyebrow, heading, outline, children }: Props) {
  const scene = useRef<HTMLDivElement>(null)
  const logo = useRef<HTMLDivElement>(null)
  const link = useRef<HTMLAnchorElement>(null)
  const [message, setMessage] = useState("")
  const timer = useRef<number | undefined>(undefined)
  const [pulse, setPulse] = useState(0)

  useEffect(() => {
    const root = scene.current!
    const mark = logo.current!
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0
    let x = 0, y = 0
    const paint = () => {
      frame = 0
      const box = root.getBoundingClientRect()
      const rect = mark.getBoundingClientRect()
      root.style.setProperty("--pan-x", (x - box.left - box.width / 2) * -.014 + "px")
      root.style.setProperty("--pan-y", (y - box.top - box.height / 2) * -.022 + "px")
      mark.style.setProperty("--light-x", x - rect.left + "px")
      mark.style.setProperty("--light-y", y - rect.top + "px")
    }
    const move = (event: PointerEvent) => {
      if (motion.matches) return
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      root.style.removeProperty("--pan-x")
      root.style.removeProperty("--pan-y")
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === root) root.toggleAttribute("data-active", entry.isIntersecting)
        else if (entry.isIntersecting) {
          entry.target.setAttribute("data-entered", "")
          observer.unobserve(entry.target)
        }
      }
    })
    observer.observe(root)
    observer.observe(root.querySelector(".home-section-heading")!)
    observer.observe(mark)
    root.addEventListener("pointermove", move, { passive: true })
    root.addEventListener("pointerdown", move, { passive: true })
    root.addEventListener("pointerleave", reset)
    motion.addEventListener("change", reset)
    return () => {
      observer.disconnect()
      reset()
      clearTimeout(timer.current)
      root.removeEventListener("pointermove", move)
      root.removeEventListener("pointerdown", move)
      root.removeEventListener("pointerleave", reset)
      motion.removeEventListener("change", reset)
    }
  }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setMessage(pl ? "Skopiowano" : "Copied")
    } catch {
      const selection = window.getSelection()
      if (link.current && selection) selection.selectAllChildren(link.current)
      setMessage(pl ? "Skopiuj ręcznie" : "Copy manually")
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(""), 2400)
  }

  return (
    <div className="home-ending" id="contact" ref={scene}>
      <div className="contact-sky" aria-hidden="true">
        <div className="contact-dust">
          {Array.from({ length: 36 }, (_, i) => <i key={i} style={{
            left: (i * 37.19 % 100) + "%", top: (30 + i * 19.7 % 58) + "%",
            animationDelay: -(i * 1.37) + "s", animationDuration: (9 + i % 8) + "s",
          }} />)}
        </div>
      </div>
      <section className="home-section home-contact">
        {heading}
        <p className="contact-eyebrow">{eyebrow}</p>
        <div className="contact-address">
          <a ref={link} className="contact-mail" href={"mailto:" + email} aria-label={email}>
            {Array.from(email, (letter, i) => <span aria-hidden="true" key={i}
              style={{ animationDelay: 380 + i * 24 + "ms" }}>
              <span style={{ animationDelay: i * 26 + "ms" }}>{letter}</span>
            </span>)}
          </a>
          <button type="button" className="contact-copy" aria-label={pl ? "Kopiuj adres e-mail" : "Copy email address"} onClick={copyEmail}>
            {(message === "Skopiowano" || message === "Copied") ? <CheckIcon width={22} /> : <ClipboardDocumentIcon width={22} />}
          </button>
          <span role="status" className="contact-feedback">{message}</span>
        </div>
      </section>
      <footer className="home-footer">
        <div ref={logo} className="contact-logo">
          <button type="button" className="contact-helmet" aria-label={pl ? "Podświetl logo DEMIGOD" : "Light up the DEMIGOD logo"}
            onClick={() => setPulse(n => n + 1)} />
          <svg viewBox="0 0 174 26" role="img" aria-label="DEMIGOD" className="contact-outline">
            <defs>{outline}</defs>
            <use href="#contact-mark" className="contact-trace" />
            <path className="contact-eyes" d="M83.3 14.45Q84.8 15 86.38 15.15L86.28 15.94Q83.9 15.6 83.3 14.45M90.84 14.45Q89.4 15 87.76 15.15L87.86 15.94Q90.24 15.6 90.84 14.45" />
            {pulse > 0 && <use key={pulse} href="#contact-mark" className="contact-pulse" />}
          </svg>
          <svg aria-hidden="true" viewBox="0 0 174 26" className="contact-light">
            <use href="#contact-mark" />
          </svg>
        </div>
        {children}
      </footer>
    </div>
  )
}
