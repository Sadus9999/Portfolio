"use client"

import { useEffect, useRef } from "react"

export default function PreviewFps() {
  const label = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = label.current
    if (!node) return
    const desktop = matchMedia("(min-width: 761px)")
    let frame = 0
    let start = 0
    let count = 0
    const tick = (now: number) => {
      if (!start) start = now
      else count++
      const elapsed = now - start
      if (elapsed >= 500) {
        node.textContent = Math.round(count * 1000 / elapsed) + " FPS"
        count = 0
        start = now
      }
      frame = requestAnimationFrame(tick)
    }
    const reset = () => {
      cancelAnimationFrame(frame)
      start = count = 0
      node.hidden = !desktop.matches || document.hidden
      if (!node.hidden) frame = requestAnimationFrame(tick)
    }
    reset()
    desktop.addEventListener("change", reset)
    document.addEventListener("visibilitychange", reset)
    return () => {
      cancelAnimationFrame(frame)
      desktop.removeEventListener("change", reset)
      document.removeEventListener("visibilitychange", reset)
    }
  }, [])

  return <div ref={label} hidden aria-hidden="true" style={{
    position: "fixed", bottom: 14, right: 14, zIndex: 2147483647,
    pointerEvents: "none", userSelect: "none", background: "#0b0816ed",
    color: "#e1d5ff", border: "1px solid #8966cb80", borderRadius: 6,
    font: "bold 14px/1.3 monospace", padding: "5px 9px", minWidth: "7ch",
    textAlign: "right",
  }}>— FPS</div>
}
