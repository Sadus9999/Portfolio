"use client"

import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { useRouter, useSelectedLayoutSegment } from "next/navigation"
import AboutScene from "../about/AboutScene"
import FooterGalaxy from "./FooterGalaxy"

type Props = { header: ReactNode, listing: ReactNode, children: ReactNode, footer: ReactNode }

export default function StudyShell({ header, listing, children, footer }: Props) {
  const router = useRouter()
  const detail = useSelectedLayoutSegment() !== null
  const [visited, setVisited] = useState(!detail)
  const [hasRead, setHasRead] = useState(detail)
  const position = useRef(0)
  const curtain = useRef<HTMLDivElement>(null)
  const pending = useRef(false)
  const index = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!detail) setVisited(true)
    else setHasRead(true)
    if (!pending.current) {
      if ((visited || !detail) && hasRead && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        curtain.current?.animate({opacity:[1,0]}, {duration:400, easing:"ease-out"})
      }
      return
    }
    const cover = curtain.current!
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: detail ? 0 : position.current, behavior: "instant" })
    const scene = index.current?.querySelector(".bio-flight")
    let frame = 0
    const start = performance.now()
    const reveal = () => {
      if (!detail && scene && !scene.matches("[data-ready],[data-failed]") && performance.now() - start < 2400) {
        frame = requestAnimationFrame(reveal)
        return
      }
      cover.getAnimations().forEach(animation => animation.cancel())
      cover.animate({ opacity:[1, 0] }, { duration:reduced ? 0 : 400, easing:"ease-out" })
      pending.current = false
    }
    frame = requestAnimationFrame(reveal)
    return () => cancelAnimationFrame(frame)
  }, [detail])

  function navigate(event: MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest("a")
    if (!link || link.origin !== location.origin || link.target || link.hash) return
    const list = link.pathname === "/case-studies"
    if (!list && !/^\/case-studies\/[^/]+$/.test(link.pathname)) return
    event.preventDefault()
    if (pending.current) return
    if (list && !detail) {
      window.scrollTo({top:0, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})
      return
    }
    if (!list && detail) return
    pending.current = true
    if (!detail) position.current = scrollY
    const destination = link.pathname + link.search
    router.prefetch(destination)
    const cover = curtain.current!
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220
    cover.animate({ opacity:[0,1] }, { duration, fill:"forwards", easing:"ease-in" }).onfinish = () => {
      router.push(destination, { scroll:false })
    }
  }

  return <main className={"demigod-home bio studies" + (detail ? " study-detail" : "")}
    id="top" lang="en" onClick={navigate}>
    {header}
    <div ref={index} className="study-index" hidden={detail} data-return={hasRead}>
      <AboutScene studies />
      {(visited || !detail) && listing}
    </div>
    {children}
    {detail ? <div className="study-footer"><FooterGalaxy />{footer}</div> : footer}
    <div ref={curtain} className="study-curtain" aria-hidden="true" />
  </main>
}
